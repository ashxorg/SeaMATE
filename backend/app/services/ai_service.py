import json
from openai import OpenAI
from app.core.config import settings

def get_client():
    if not settings.OPENAI_API_KEY:
        return None
    return OpenAI(api_key=settings.OPENAI_API_KEY)

def generate_clarifying_questions(idea: str) -> list:
    client = get_client()
    if not client:
        return [
            "What type of users will interact with this system?",
            "Are there any specific security or performance constraints?",
            "What external integrations are required?"
        ]
        
    prompt = f"Analyze this software idea: '{idea}'. Generate exactly 3 clarifying questions to gather missing architectural and functional context. Return ONLY a valid JSON array of strings."
    
    response = client.chat.completions.create(
        model="gpt-3.5-turbo",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.7
    )
    try:
        data = json.loads(response.choices[0].message.content)
        return data[:3]
    except:
         return ["Could not parse questions", "What are the actors?", "What are constraints?"]

def generate_structured_requirements(idea: str, qa_pairs: list, feedback: str = None) -> str:
    client = get_client()
    context = f"Idea:\n{idea}\n\nQ&A Context:\n"
    for qa in qa_pairs:
        context += f"Q: {qa['question']}\nA: {qa['answer']}\n"
        
    if feedback:
        context += f"\nReviewer Feedback to Incorporate in this Revision:\n{feedback}\n"
        
    if not client:
        mock = {
            "introduction": "This is a mocked requirements document based on idea: " + idea,
            "functional_requirements": [
                {"id": "FR-1", "description": "The system shall allow users to log in securely."}
            ],
            "non_functional_requirements": [
                {"id": "NFR-1", "description": "The system shall display UML generation within 3 seconds."}
            ],
            "constraints": [
                {"id": "CON-1", "description": "Must be built in Python using FastAPI."}
            ],
            "assumptions": [
                {"id": "ASSUMP-1", "description": "Local users have sqlite3 bindings available."}
            ]
        }
        return json.dumps(mock)
        
    prompt = f"""Based on the following context, generate a structured Software Requirements Specification.
You MUST output ONLY valid JSON matching this structure exactly (arrays of objects with 'id' and 'description'):
{{
  "introduction": "...",
  "functional_requirements": [{{"id": "FR-1", "description": "..."}}],
  "non_functional_requirements": [{{"id": "NFR-1", "description": "..."}}],
  "constraints": [{{"id": "CON-1", "description": "..."}}],
  "assumptions": [{{"id": "ASSUMP-1", "description": "..."}}]
}}

Context:
{context}
"""
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"},
        temperature=0.4
    )
    return response.choices[0].message.content

def generate_plantuml(requirement_json: str, diagram_type: str) -> str:
    client = get_client()
    if not client:
        return "@startuml\nactor User\nusecase \"Login\" as FR1\nUser -> FR1\n@enduml"
        
    prompt = f"""Generate a valid PlantUML script for a {diagram_type} diagram based on these requirements.
Return ONLY the PlantUML code string wrapped in @startuml and @enduml. Do not use markdown blocks.
Where appropriate, map actors, classes, or use cases to the Requirement IDs (e.g. FR-1) in aliases.
Requirements JSON:
{requirement_json}
"""
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3
    )
    return response.choices[0].message.content.replace("```plantuml", "").replace("```", "").strip()
