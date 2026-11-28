import joblib
from fastapi import FastAPI
from pydantic import BaseModel, Field
from typing import Annotated,Literal
import pandas as pd
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi import HTTPException

model = joblib.load("wizpersona_model.pkl")
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    "https://wizpersona.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

@app.get("/")
def home():
    return {'Message':"harry potter house prediction api is running"}

#pydantic
class UserInput(BaseModel):
    Courage: Annotated[Literal[1,2,3,4,5,6,7,8,9,10],Field(...,description="rate the courage from 1 to 10")]
    Ambition: Annotated[Literal[1,2,3,4,5,6,7,8,9,10],Field(...,description="rate the ambition from 1 to 10")]
    Intelligence:Annotated[Literal[1,2,3,4,5,6,7,8,9,10],Field(...,description="rate the intelligence from 1 to 10")]
    Loyalty: Annotated[Literal[1,2,3,4,5,6,7,8,9,10],Field(...,description="rate the loyalty from 1 to 10")]
    DADA_Skill:Annotated[Literal[1,2,3,4,5,6,7,8,9,10],Field(...,description="rate the dada skills from 1 to 10")]
    Potions_Skill:Annotated[Literal[1,2,3,4,5,6,7,8,9,10],Field(...,description="rate the potions skills from 1 to 10")]
    Charms_Skill:Annotated[Literal[1,2,3,4,5,6,7,8,9,10],Field(...,description="rate the charms skills from 1 to 10")]
    Herbology_Skill:Annotated[Literal[1,2,3,4,5,6,7,8,9,10],Field(...,description="rate the Herbology skills from 1 to 10")]
    Favorite_Spell:Annotated[Literal["lumos","wingardium leviosa","protego","expelliarmus","stupefy"],Field(...,description="choose your favourite spell out of them")]
    Favorite_Muggle_Subject:Annotated[Literal["History","Mathematics","Art","Science","Music","Geography"],Field(...,description="choose your favourite muggle subject")]
class PredictionResponse(BaseModel):
    predicted_house: str
    message: str

@app.post("/predict",response_model=PredictionResponse)
def house_prediction(data: UserInput):
    try:
        input_df = pd.DataFrame([{
            'Courage': data.Courage,
            'Ambition': data.Ambition,
            'Intelligence': data.Intelligence,
            'Loyalty': data.Loyalty,
            'DADA_Skill': data.DADA_Skill,
            'Potions_Skill': data.Potions_Skill,
            'Charms_Skill': data.Charms_Skill,
            'Herbology_Skill': data.Herbology_Skill,
            'Favorite_Spell': data.Favorite_Spell,
            'Favorite_Muggle_Subject': data.Favorite_Muggle_Subject
        }])
        prediction = model['pipeline'].predict(input_df)[0]
        predicted_house = model['label_encoder'].inverse_transform([prediction])[0]
        return{
            "predicted_house":str(predicted_house),
            "message": f"congratulations you belongs to {predicted_house}"
        }
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Something went wrong while predicting the house."
        )