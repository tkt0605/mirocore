from src.mirocore.api import delete_memory_api

def test_delete_memory_api():
    assert delete_memory_api("test", "test") == {
        "deleted": True,
        "message": "記憶を削除しました。",
        "results": [],
    }
