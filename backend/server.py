from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, HttpUrl
from typing import List, Optional
import uuid
from datetime import datetime
import requests
from bs4 import BeautifulSoup
import re
from urllib.parse import urljoin, urlparse


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Helper functions
def extract_content_from_url(url: str, extract_images: bool = True, extract_links: bool = True):
    """Extract content from a given URL"""
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
        
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # Extract title
        title = None
        if soup.title:
            title = soup.title.string.strip()
        
        # Extract description from meta tags
        description = None
        meta_desc = soup.find('meta', attrs={'name': 'description'})
        if meta_desc:
            description = meta_desc.get('content', '').strip()
        
        # Remove script and style elements
        for script in soup(["script", "style"]):
            script.decompose()
        
        # Extract main content
        content = soup.get_text()
        # Clean up whitespace
        content = re.sub(r'\n\s*\n', '\n\n', content)
        content = re.sub(r' +', ' ', content)
        content = content.strip()
        
        # Extract images if requested
        images = []
        if extract_images:
            img_tags = soup.find_all('img')
            for img in img_tags:
                src = img.get('src')
                if src:
                    # Convert relative URLs to absolute
                    absolute_url = urljoin(url, src)
                    images.append(absolute_url)
        
        # Extract links if requested
        links = []
        if extract_links:
            a_tags = soup.find_all('a', href=True)
            for a in a_tags:
                href = a['href']
                if href and not href.startswith('#'):
                    # Convert relative URLs to absolute
                    absolute_url = urljoin(url, href)
                    links.append(absolute_url)
        
        return {
            'title': title,
            'description': description,
            'content': content,
            'images': images[:20],  # Limit to first 20 images
            'links': links[:50],    # Limit to first 50 links
            'content_length': len(content)
        }
        
    except requests.RequestException as e:
        raise HTTPException(status_code=400, detail=f"Error fetching URL: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing content: {str(e)}")


# Define Models
class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheckCreate(BaseModel):
    client_name: str

class URLExtractRequest(BaseModel):
    url: str
    extract_images: bool = True
    extract_links: bool = True

class ExtractedContent(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    url: str
    title: Optional[str] = None
    description: Optional[str] = None
    content: str
    images: List[str] = []
    links: List[str] = []
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    content_length: int = 0

class ExtractedContentResponse(BaseModel):
    id: str
    url: str
    title: Optional[str] = None
    description: Optional[str] = None
    content: str
    images: List[str] = []
    links: List[str] = []
    timestamp: datetime
    content_length: int

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.dict())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]

@api_router.post("/extract-url", response_model=ExtractedContentResponse)
async def extract_url_content(request: URLExtractRequest):
    """Extract content from a URL and optionally save it"""
    try:
        # Extract content from URL
        extracted_data = extract_content_from_url(
            request.url,
            request.extract_images,
            request.extract_links
        )
        
        # Create the extracted content object
        extracted_content = ExtractedContent(
            url=request.url,
            title=extracted_data['title'],
            description=extracted_data['description'],
            content=extracted_data['content'],
            images=extracted_data['images'],
            links=extracted_data['links'],
            content_length=extracted_data['content_length']
        )
        
        # Save to database
        await db.extracted_content.insert_one(extracted_content.dict())
        
        return ExtractedContentResponse(**extracted_content.dict())
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(e)}")

@api_router.get("/extracted-content", response_model=List[ExtractedContentResponse])
async def get_extracted_content(limit: int = 20, skip: int = 0):
    """Get list of previously extracted content"""
    try:
        cursor = db.extracted_content.find().sort("timestamp", -1).skip(skip).limit(limit)
        extracted_items = await cursor.to_list(length=limit)
        return [ExtractedContentResponse(**item) for item in extracted_items]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving content: {str(e)}")

@api_router.get("/extracted-content/{content_id}", response_model=ExtractedContentResponse)
async def get_extracted_content_by_id(content_id: str):
    """Get specific extracted content by ID"""
    try:
        content = await db.extracted_content.find_one({"id": content_id})
        if not content:
            raise HTTPException(status_code=404, detail="Content not found")
        return ExtractedContentResponse(**content)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving content: {str(e)}")

@api_router.delete("/extracted-content/{content_id}")
async def delete_extracted_content(content_id: str):
    """Delete extracted content by ID"""
    try:
        result = await db.extracted_content.delete_one({"id": content_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Content not found")
        return {"message": "Content deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting content: {str(e)}")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
