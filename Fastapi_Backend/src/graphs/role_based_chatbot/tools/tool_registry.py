from .student_tools import *
from .instructor_tools import *
from .admin_tools import *

ALL_TOOLS_User = [get_my_courses, get_course_progress]

ALL_TOOLS_Instructor = [
    get_my_created_courses,
]

ALL_TOOLS_Admin = [get_all_users, get_user_detail, get_all_courses]

# Combine all tools for intent detection and execution
ALL_TOOLS = ALL_TOOLS_User + ALL_TOOLS_Instructor + ALL_TOOLS_Admin

# Fast lookup using tool name
TOOL_MAP = {tool.name: tool for tool in ALL_TOOLS}
