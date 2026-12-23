import Review from "../Models/review.js";
import mongoose from "mongoose";

const Mongo_URL = "mongodb://127.0.0.1:27017/Video_Host";
async function main() {
  await mongoose.connect(Mongo_URL);
}

main()
  .then((res) => {
    console.log("DB connection success ");
  })
  .catch((err) => {
    console.log(err);
  });
  

const courseIds = [
  "6a6f5954705503c5150de30b",
  "6a722e76439a48b333c66bd4",
  "6a722f75439a48b333c66bed",
];

const authors = [
  "6a6f5871705503c5150de2f8",
  "6a6f5a0e705503c5150de366",
  "6a6f7c914b064dceb3921272",
];

const reviews = [
  // Course 1
  {
    course_id: courseIds[0],
    author: authors[0],
    rating: 5,
    review: "Excellent course! The concepts are explained very clearly.",
  },
  {
    course_id: courseIds[0],
    author: authors[1],
    rating: 4,
    review: "Very helpful course with good practical examples.",
  },
  {
    course_id: courseIds[0],
    author: authors[2],
    rating: 5,
    review: "Amazing content and easy-to-understand explanations.",
  },
  {
    course_id: courseIds[0],
    author: authors[0],
    rating: 4,
    review: "Good course for beginners. Learned many new things.",
  },
  {
    course_id: courseIds[0],
    author: authors[1],
    rating: 5,
    review: "One of the best courses I have taken.",
  },
  {
    course_id: courseIds[0],
    author: authors[2],
    rating: 4,
    review: "Well structured lectures and useful examples.",
  },
  {
    course_id: courseIds[0],
    author: authors[0],
    rating: 5,
    review: "Highly recommended. Great teaching quality.",
  },
  {
    course_id: courseIds[0],
    author: authors[1],
    rating: 3,
    review: "Good course, but some topics need more explanation.",
  },
  {
    course_id: courseIds[0],
    author: authors[2],
    rating: 4,
    review: "Nice learning experience with practical knowledge.",
  },
  {
    course_id: courseIds[0],
    author: authors[0],
    rating: 5,
    review: "Excellent instructor and very informative content.",
  },

  // Course 2
  {
    course_id: courseIds[1],
    author: authors[0],
    rating: 4,
    review: "Very informative and useful for practical development.",
  },
  {
    course_id: courseIds[1],
    author: authors[1],
    rating: 5,
    review: "Excellent explanations with real-world examples.",
  },
  {
    course_id: courseIds[1],
    author: authors[2],
    rating: 4,
    review: "Great course with well-organized content.",
  },
  {
    course_id: courseIds[1],
    author: authors[0],
    rating: 5,
    review: "Amazing course. Everything is explained step by step.",
  },
  {
    course_id: courseIds[1],
    author: authors[1],
    rating: 4,
    review: "Good content and beginner-friendly teaching.",
  },
  {
    course_id: courseIds[1],
    author: authors[2],
    rating: 5,
    review: "I really enjoyed learning from this course.",
  },
  {
    course_id: courseIds[1],
    author: authors[0],
    rating: 3,
    review: "The course is good, but needs more projects.",
  },
  {
    course_id: courseIds[1],
    author: authors[1],
    rating: 4,
    review: "Helpful lectures and clear explanations.",
  },
  {
    course_id: courseIds[1],
    author: authors[2],
    rating: 5,
    review: "Fantastic course. Worth the time and effort.",
  },
  {
    course_id: courseIds[1],
    author: authors[0],
    rating: 4,
    review: "Very useful for improving development skills.",
  },

  // Course 3
  {
    course_id: courseIds[2],
    author: authors[0],
    rating: 5,
    review: "Outstanding course with excellent teaching.",
  },
  {
    course_id: courseIds[2],
    author: authors[1],
    rating: 5,
    review: "Very detailed and easy-to-follow lectures.",
  },
  {
    course_id: courseIds[2],
    author: authors[2],
    rating: 4,
    review: "Great course for building strong fundamentals.",
  },
  {
    course_id: courseIds[2],
    author: authors[0],
    rating: 5,
    review: "Excellent practical examples and explanations.",
  },
  {
    course_id: courseIds[2],
    author: authors[1],
    rating: 4,
    review: "Really helpful course for learning new skills.",
  },
  {
    course_id: courseIds[2],
    author: authors[2],
    rating: 5,
    review: "Amazing learning experience. Highly recommended.",
  },
  {
    course_id: courseIds[2],
    author: authors[0],
    rating: 5,
    review: "The instructor explains every topic perfectly.",
  },
  {
    course_id: courseIds[2],
    author: authors[1],
    rating: 3,
    review: "Good course, but some lectures could be improved.",
  },
  {
    course_id: courseIds[2],
    author: authors[2],
    rating: 4,
    review: "Well-designed course with useful content.",
  },
  {
    course_id: courseIds[2],
    author: authors[0],
    rating: 5,
    review: "Excellent course. I learned a lot from it.",
  },
];

async function insert() {
  await Review.insertMany(reviews);
}

insert();

console.log("30 demo reviews inserted successfully!");
