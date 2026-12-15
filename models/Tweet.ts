import { Schema, models, model } from "mongoose"

const TweetSchema = new Schema(
  {
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true, maxlength: 280 },
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
)

export default models.Tweet || model("Tweet", TweetSchema)