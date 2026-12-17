
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from database.connection import Base, engine
from models.user import User
from models.medicine import Medicine
from routers import auth, medicine


# Create database tables
Base.metadata.create_all(bind=engine)


# Initialize FastAPI
app = FastAPI(
    title="Medical Store Management System",
    description="API for managing users and medicines",
    version="1.0"
)


# Configure static files
app.mount(
    "/static",
    StaticFiles(directory="static"),
    name="static"
)


# Configure Jinja2 templates
templates = Jinja2Templates(directory="templates")


# Register API routers
app.include_router(auth.router)
app.include_router(medicine.router)


# Home page
@app.get("/")
def home(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="login.html",
        context={}
    )


@app.get("/dashboard")
def dashboard(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="dashboard.html",
        context={}
    )


@app.get("/signup-page")
def signup_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="signup.html",
        context={}
    )


@app.get("/medicines-page")
def medicines_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="medicines.html",
        context={}
    )


@app.get("/edit-medicine-page/{medicine_id}")
def edit_medicine_page(request: Request, medicine_id: int):
    return templates.TemplateResponse(
        request=request,
        name="edit_medicine.html",
        context={"medicine_id": medicine_id}
    )


@app.get("/add-medicine-page")
def add_medicine_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="add_medicine.html",
        context={}
    )
