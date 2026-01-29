def calculate_credits(hours: int, policy: str) -> float:
    if policy.upper() == "UGC":
        return round(hours / 30.0, 2)
    elif policy.upper() == "AICTE":
        return round(hours / 40.0, 2)
    else:
        raise ValueError("Unknown policy")
# services/credit_engine.py
def calculate_credits(hours: int, policy: str) -> int:
    rules = {
        "UGC": 30,
        "AICTE": 40
    }
    return max(hours // rules[policy], 1)
