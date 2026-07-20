import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    AWS_REGION: str = os.getenv("AWS_REGION", "us-east-1")
    AWS_ACCESS_KEY_ID: str = os.getenv("AWS_ACCESS_KEY_ID", "")
    AWS_SECRET_ACCESS_KEY: str = os.getenv("AWS_SECRET_ACCESS_KEY", "")
    DYNAMODB_TABLE: str = os.getenv("DYNAMODB_TABLE", "cloud_metrics")
    DYNAMODB_ENDPOINT: str = os.getenv("DYNAMODB_ENDPOINT", "")
    USE_DYNAMODB: bool = os.getenv("USE_DYNAMODB", "false").lower() == "true"
    DB_BACKEND: str = os.getenv("DB_BACKEND", "local")

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
