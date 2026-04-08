import os
from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DATA_DIR = os.path.join(BASE_DIR, 'data')
UPLOADS_DIR = os.path.join(BASE_DIR, 'uploads')

os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(UPLOADS_DIR, exist_ok=True)


class Settings(BaseSettings):
    gemini_api_key: str = Field(validation_alias=AliasChoices("GEMINI_API_KEY", "API_KEY"))
    gemini_api_base: str = Field(
        default="https://generativelanguage.googleapis.com",
        validation_alias=AliasChoices("GEMINI_API_BASE", "API_BASE"),
    )
    gemini_api_version: str = Field(default="v1beta", validation_alias=AliasChoices("GEMINI_API_VERSION"))
    chat_model: str = Field(
        default="gemini-2.5-flash",
        validation_alias=AliasChoices("GEMINI_CHAT_MODEL", "CHAT_MODEL"),
    )
    embed_model: str = Field(
        default="gemini-embedding-001",
        validation_alias=AliasChoices("GEMINI_EMBED_MODEL", "EMBED_MODEL"),
    )
    database_url: str = f"sqlite:///{os.path.join(DATA_DIR, 'knowledge_base.db')}"
    uploads_dir: str = UPLOADS_DIR
    chunk_size: int = 800
    chunk_overlap: int = 120
    top_k: int = 5
    request_timeout_seconds: int = 60

    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(__file__), ".env"),
        extra="ignore",
    )

    @property
    def gemini_api_root(self) -> str:
        return f"{self.gemini_api_base.rstrip('/')}/{self.gemini_api_version}"


settings = Settings()
