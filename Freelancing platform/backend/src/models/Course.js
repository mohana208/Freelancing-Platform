import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
  {
    title: String,
    level: String,
    duration: String,
    description: String,
    lessons: [String],
    quiz: [{ question: String, options: [String], answer: String }]
  },
  { timestamps: true }
);

export default mongoose.models.Course || mongoose.model("Course", courseSchema);
