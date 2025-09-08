# app/db/redis.py
import os
from upstash_redis import Redis
from app.utils.constants import RedisConfig
from loguru import logger

_redis = None

def initialize_redis():
    """Initialize and return Redis client (singleton)."""
    global _redis
    
    if _redis is not None:
        return _redis  # Already initialized
    
    url = os.getenv(RedisConfig.URL)
    token = os.getenv(RedisConfig.TOKEN)
    
    if not url or not token:
        logger.warning("Redis credentials not set. Redis functionality will not work.")
        return None
    
    try:
        _redis = Redis(url=url, token=token)
        logger.info("Redis client initialized successfully.")
        return _redis
    except Exception as e:
        logger.error(f"Error initializing Redis client: {e}")
        return None


def get_redis():
    """Retrieve the initialized Redis client."""
    if _redis is None:
        raise RuntimeError("Redis client not initialized. Call initialize_redis() first.")
    return _redis
