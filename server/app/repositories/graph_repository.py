# app/repositories/graph_repository.py
import json
from typing import Optional, Dict


class GraphRepository:
    PREFIX = "graph:"
    INDEX_KEY = "graphs:index"

    @staticmethod
    def _key(graph_id: str) -> str:
        return f"{GraphRepository.PREFIX}{graph_id}"

    @staticmethod
    def insert(redis, graph: dict) -> dict:
        """
        Insert a new graph instance into Redis.
        """
        key = GraphRepository._key(graph["graph_id"])
        redis.set(key, json.dumps(graph))
        redis.sadd(GraphRepository.INDEX_KEY, graph["graph_id"])
        return graph

    @staticmethod
    def get(redis, graph_id: str) -> Optional[Dict]:
        """
        Retrieve a graph instance by ID.
        """
        raw = redis.get(GraphRepository._key(graph_id))
        return json.loads(raw) if raw else None

    @staticmethod
    def update(redis, graph_id: str, updates: dict) -> Optional[Dict]:
        """
        Update an existing graph instance. 
        Only `graph` field is mutable — graph_id and timeline_id are immutable.
        """
        key = GraphRepository._key(graph_id)
        raw = redis.get(key)
        if not raw:
            return None

        current = json.loads(raw)

        # never allow identity fields to change
        updates.pop("graph_id", None)
        updates.pop("timeline_id", None)

        current.update(updates)
        redis.set(key, json.dumps(current))
        return current

    @staticmethod
    def delete(redis, graph_id: str) -> bool:
        """
        Delete a graph instance from Redis.
        """
        key = GraphRepository._key(graph_id)
        if not redis.exists(key):
            return False
        redis.delete(key)
        redis.srem(GraphRepository.INDEX_KEY, graph_id)
        return True
