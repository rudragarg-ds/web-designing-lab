import mongoose from "mongoose";

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120
  },
  author: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  year: {
    type: Number,
    min: 1,
    max: 2100,
    default: null
  }
}, {
  timestamps: true
});

export default mongoose.model("Book", bookSchema);
