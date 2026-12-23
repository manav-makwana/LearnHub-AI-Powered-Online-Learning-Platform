from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )

    MONGO_URL: str
    DB_NAME: str
    JWT_SECRET:str

settings = Settings()