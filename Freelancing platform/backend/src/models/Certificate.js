import mongoose from "mongoose";

const certificateSchema = new mongoose.Schema(
  {
    userId: String,
    courseId: String,
    title: String,
    issuedAt: String,
    downloadUrl: String,
    fileName: String,
    certificateNumber: String
  },
  { timestamps: true }
);

export default mongoose.models.Certificate || mongoose.model("Certificate", certificateSchema);
