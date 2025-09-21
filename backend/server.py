from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="Atomic Design Learning Platform")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models for Atomic Design Platform
class AtomicComponent(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    type: str  # "atom", "molecule", "organism", "template", "page"
    description: str
    example_code: Optional[str] = None
    visual_example: Optional[str] = None
    properties: Dict[str, Any] = {}
    parent_components: List[str] = []  # For tracking component hierarchy
    created_at: datetime = Field(default_factory=datetime.utcnow)

class UserProgress(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_session: str
    current_stage: str  # "atoms", "molecules", "organisms", "templates", "pages"
    completed_exercises: List[str] = []
    score: int = 0
    last_activity: datetime = Field(default_factory=datetime.utcnow)

class Exercise(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    stage: str
    title: str
    description: str
    exercise_type: str  # "identification", "building", "quiz"
    options: List[str] = []
    correct_answer: str
    explanation: str
    difficulty: str = "beginner"

class UserAnswer(BaseModel):
    exercise_id: str
    user_session: str
    answer: str
    is_correct: bool
    submitted_at: datetime = Field(default_factory=datetime.utcnow)

# Predefined atomic design components
ATOMIC_COMPONENTS = [
    # ATOMS
    {
        "name": "Botón Primario",
        "type": "atom",
        "description": "Elemento de acción principal con estilos base",
        "example_code": '<button class="bg-blue-500 text-white px-4 py-2 rounded">Click aquí</button>',
        "visual_example": "primary-button",
        "properties": {"color": "blue", "padding": "medium", "rounded": True}
    },
    {
        "name": "Campo de Texto",
        "type": "atom", 
        "description": "Input básico para entrada de texto",
        "example_code": '<input type="text" class="border border-gray-300 px-3 py-2 rounded" placeholder="Escribe aquí">',
        "visual_example": "text-input",
        "properties": {"border": True, "placeholder": "text"}
    },
    {
        "name": "Etiqueta",
        "type": "atom",
        "description": "Label para identificar campos de formulario",
        "example_code": '<label class="text-gray-700 font-medium">Nombre:</label>',
        "visual_example": "label",
        "properties": {"color": "gray", "weight": "medium"}
    },
    # MOLECULES
    {
        "name": "Formulario de Búsqueda",
        "type": "molecule",
        "description": "Combinación de label, input y botón para búsqueda",
        "example_code": '''<div class="flex gap-2">
  <label class="sr-only">Buscar</label>
  <input type="text" placeholder="Buscar..." class="border px-3 py-2 rounded">
  <button class="bg-blue-500 text-white px-4 py-2 rounded">Buscar</button>
</div>''',
        "visual_example": "search-form",
        "parent_components": ["Campo de Texto", "Botón Primario", "Etiqueta"]
    },
    {
        "name": "Tarjeta de Producto",
        "type": "molecule",
        "description": "Componente que muestra información de un producto",
        "example_code": '''<div class="border rounded-lg p-4 shadow-sm">
  <img src="product.jpg" class="w-full h-32 object-cover rounded">
  <h3 class="font-semibold mt-2">Nombre del Producto</h3>
  <p class="text-gray-600 text-sm">Descripción corta</p>
  <button class="bg-green-500 text-white px-3 py-1 rounded mt-2">Comprar</button>
</div>''',
        "visual_example": "product-card",
        "parent_components": ["Botón Primario", "Etiqueta"]
    },
    # ORGANISMS
    {
        "name": "Header del Sitio",
        "type": "organism",
        "description": "Encabezado completo con logo, navegación y búsqueda",
        "example_code": '''<header class="bg-white border-b px-6 py-4">
  <div class="flex items-center justify-between">
    <img src="logo.png" class="h-8" alt="Logo">
    <nav class="hidden md:flex space-x-6">
      <a href="#" class="text-gray-700">Inicio</a>
      <a href="#" class="text-gray-700">Productos</a>
      <a href="#" class="text-gray-700">Contacto</a>
    </nav>
    <div class="flex gap-2">
      <input type="text" placeholder="Buscar..." class="border px-3 py-2 rounded">
      <button class="bg-blue-500 text-white px-4 py-2 rounded">Buscar</button>
    </div>
  </div>
</header>''',
        "visual_example": "site-header",
        "parent_components": ["Formulario de Búsqueda", "Etiqueta"]
    }
]

# API Endpoints
@api_router.get("/")
async def root():
    return {"message": "Atomic Design Learning Platform API"}

@api_router.get("/components", response_model=List[AtomicComponent])
async def get_components(component_type: Optional[str] = None):
    """Get all components or filter by type"""
    try:
        query = {}
        if component_type:
            query["type"] = component_type
            
        components = await db.atomic_components.find(query).to_list(1000)
        if not components:
            # Initialize with predefined components
            for comp_data in ATOMIC_COMPONENTS:
                component = AtomicComponent(**comp_data)
                await db.atomic_components.insert_one(component.dict())
            components = await db.atomic_components.find(query).to_list(1000)
            
        return [AtomicComponent(**comp) for comp in components]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/components/{component_id}", response_model=AtomicComponent)
async def get_component(component_id: str):
    """Get specific component by ID"""
    try:
        component = await db.atomic_components.find_one({"id": component_id})
        if not component:
            raise HTTPException(status_code=404, detail="Component not found")
        return AtomicComponent(**component)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/exercises/{stage}")
async def get_exercises(stage: str):
    """Get exercises for specific atomic design stage"""
    exercises = {
        "atoms": [
            {
                "id": "atoms_q1",
                "title": "Identificar Átomos",
                "description": "¿Cuál de los siguientes es un átomo en diseño atómico?",
                "exercise_type": "quiz",
                "options": ["Formulario de login", "Botón", "Header del sitio", "Página de contacto"],
                "correct_answer": "Botón",
                "explanation": "Un botón es un átomo porque es un elemento HTML básico que no se puede descomponer más."
            },
            {
                "id": "atoms_q2", 
                "title": "Propiedades de Átomos",
                "description": "Los átomos en diseño atómico establecen:",
                "exercise_type": "quiz",
                "options": ["La navegación del sitio", "Los estilos base del sistema", "La estructura de páginas", "El contenido final"],
                "correct_answer": "Los estilos base del sistema",
                "explanation": "Los átomos definen las propiedades fundamentales como colores, tipografías y espaciados."
            }
        ],
        "molecules": [
            {
                "id": "molecules_q1",
                "title": "Crear Molécula",
                "description": "¿Qué átomos forman un formulario de búsqueda?",
                "exercise_type": "quiz", 
                "options": ["Label + Input + Botón", "Solo Input", "Header + Footer", "Imagen + Texto"],
                "correct_answer": "Label + Input + Botón",
                "explanation": "Una molécula de formulario de búsqueda combina una etiqueta, un campo de entrada y un botón."
            },
            {
                "id": "molecules_q2",
                "title": "Principio de Moléculas",
                "description": "Las moléculas siguen el principio de:",
                "exercise_type": "quiz",
                "options": ["Hacer muchas cosas", "Responsabilidad única", "Ser complejas", "Incluir contenido final"],
                "correct_answer": "Responsabilidad única", 
                "explanation": "Las moléculas deben hacer una cosa y hacerla bien, siguiendo el principio de responsabilidad única."
            }
        ],
        "organisms": [
            {
                "id": "organisms_q1",
                "title": "Identificar Organismo",
                "description": "¿Cuál es un ejemplo de organismo?",
                "exercise_type": "quiz",
                "options": ["Un botón", "Un input", "Header del sitio web", "Una etiqueta"],
                "correct_answer": "Header del sitio web",
                "explanation": "Un header es un organismo porque combina múltiples moléculas y átomos en una sección completa."
            }
        ]
    }
    
    return exercises.get(stage, [])

@api_router.post("/progress")
async def update_progress(progress: UserProgress):
    """Update user learning progress"""
    try:
        await db.user_progress.replace_one(
            {"user_session": progress.user_session},
            progress.dict(),
            upsert=True
        )
        return {"message": "Progress updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/progress/{user_session}")
async def get_progress(user_session: str):
    """Get user progress"""
    try:
        progress = await db.user_progress.find_one({"user_session": user_session})
        if not progress:
            # Create default progress
            default_progress = UserProgress(
                user_session=user_session,
                current_stage="atoms",
                completed_exercises=[],
                score=0
            )
            await db.user_progress.insert_one(default_progress.dict())
            return default_progress
        return UserProgress(**progress)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/submit-answer")
async def submit_answer(answer: UserAnswer):
    """Submit exercise answer"""
    try:
        await db.user_answers.insert_one(answer.dict())
        
        # Update progress
        progress = await db.user_progress.find_one({"user_session": answer.user_session})
        if progress:
            progress_obj = UserProgress(**progress)
            if answer.exercise_id not in progress_obj.completed_exercises:
                progress_obj.completed_exercises.append(answer.exercise_id)
                if answer.is_correct:
                    progress_obj.score += 10
                await db.user_progress.replace_one(
                    {"user_session": answer.user_session},
                    progress_obj.dict()
                )
        
        return {"message": "Answer submitted successfully", "is_correct": answer.is_correct}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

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