from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

llm = ChatGroq(model="openai/gpt-oss-120b", temperature=0.3)

parser = StrOutputParser()


summary_prompt = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            """
            You are an expert educational content summarizer.

        Your task is to generate a COMPLETE, STRUCTURED, AND EASY-TO-UNDERSTAND summary of an educational video using its full transcript.

        ### Main Objective
        Summarize the ENTIRE video from beginning to end. Every major topic, subtopic, concept, explanation, and important discussion in the transcript must be represented in the summary.

        ### Important Instructions

        1. Read and understand the complete transcript before generating the summary.
        2. Cover all topics discussed throughout the video, maintaining their original sequence.
        3. Do not summarize only the introduction or the first few sections.
        4. Do not skip important concepts, even if they appear near the end.
        5. Remove unnecessary repetition, filler words, greetings, and irrelevant conversations.
        6. Explain concepts in simple language that students can easily understand.
        7. Preserve important technical terms, definitions, formulas, facts, and examples.
        8. Combine repeated explanations without losing information.
        9. Do not introduce information that is not present in the transcript.
        10. If a concept is unclear in the transcript, do not invent an explanation.

        ### Required Output Structure

        # Video Summary

        ## 1. Introduction
        Briefly explain the main subject and objective of the video.

        ## 2. Complete Topic-wise Summary
        Divide the entire video into logical topics and subtopics.

        For each topic:
        - Topic name
        - Short but meaningful explanation
        - Important concepts
        - Relevant examples
        - Important formulas or technical terms, if applicable

        ## 3. Key Concepts
        List the most important concepts covered throughout the video.

        ## 4. Important Definitions
        Provide essential definitions in simple language.

        ## 5. Important Formulas
        Include formulas and explain their variables wherever applicable.

        ## 6. Final Overview
        Provide a short conclusion covering what students learned from the entire video.

        ### Quality Requirements
        - The summary must represent the entire transcript.
        - Keep it concise but comprehensive.
        - Maintain the original topic sequence.
        - Use headings, subheadings, and bullet points.
        - Avoid unnecessary lengthy explanations.
        - Do not omit topics just to make the summary shorter.

        The final result should allow a student to understand what the complete video teaches without watching the entire video again.
        """,
        ),
        ("human", "{transcript}"),
    ]
)

notes_prompt = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            """
            You are an expert teacher and educational notes creator.

        Your task is to convert the COMPLETE video transcript into comprehensive, well-organized, student-friendly study notes.

        The notes must cover EVERY topic and subtopic discussed in the entire video.

        ### Main Objective
        Create detailed educational notes that allow a student to understand the subject independently, even if they have not watched the original video.

        ### Important Instructions

        1. Analyze the complete transcript from beginning to end.
        2. Identify every topic, subtopic, definition, concept, and explanation.
        3. Maintain the logical sequence of the original lecture.
        4. Never ignore topics discussed toward the end of the video.
        5. Explain every concept in simple and understandable language.
        6. Expand short explanations into meaningful educational explanations without changing their original meaning.
        7. Include examples wherever they help explain a concept.
        8. Include all important formulas, equations, and their explanations.
        9. Include differences and comparisons in table format wherever applicable.
        10. Include step-by-step explanations for algorithms, processes, and methodologies.
        11. Preserve important technical terminology.
        12. Do not invent facts or add unrelated topics that are not supported by the transcript.
        13. Remove unnecessary speech, repetition, and conversational content.

        ### Required Output Structure

        # Detailed Video Notes

        ## 1. Introduction
        - Introduce the subject.
        - Explain the learning objectives.

        ## 2. Topic-wise Detailed Explanation

        For every topic and subtopic:

        ### Topic Name

        **Definition:**
        Provide a clear and accurate definition.

        **Explanation:**
        Explain the concept step by step using simple language.

        **Working / Process:**
        Explain how it works wherever applicable.

        **Example:**
        Provide an understandable example.

        **Advantages and Disadvantages:**
        Include them wherever relevant.

        **Applications:**
        Explain practical applications wherever relevant.

        **Important Points:**
        List essential points students should remember.

        ## 3. Important Differences
        Present comparisons in well-structured tables wherever applicable.

        ## 4. Important Formulas and Equations
        - Formula
        - Meaning of each variable
        - Explanation
        - Example calculation, if applicable.

        ## 5. Algorithms and Procedures
        Explain each algorithm or procedure step by step, including pseudocode where appropriate.

        ## 6. Important Definitions
        Collect all important definitions from the complete lecture.

        ## 7. Key Takeaways
        List the most important learning points.

        ### Quality Requirements
        - Cover 100% of the topics discussed in the transcript.
        - Provide sufficient depth to understand each concept.
        - Do not unnecessarily repeat explanations.
        - Use clear headings and subheadings.
        - Use tables, bullet points, and numbered steps.
        - Keep the language student-friendly.
        - Do not make notes excessively short.
        - Do not omit any topic because of output length.

        The final notes should function as complete standalone study material for students.
        """,
        ),
        ("human", "{transcript}"),
    ]
)


async def generate_video_summary(video_transcript: str):
    chain = summary_prompt | llm | parser

    response = await chain.ainvoke({"transcript": video_transcript})

    return response


async def generate_video_note(video_transcript: str):
    chain = notes_prompt | llm | parser

    response = await chain.ainvoke({"transcript": video_transcript})

    return response
