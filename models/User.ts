import { Schema, models, model } from "mongoose"

const UserSchema = new Schema(
  {
    name: String,
    email: String,
    image: String,
    username: { type: String, unique: true, sparse: true },
  },
  { collection: "users", timestamps: true }
)

export default models.User || model("User", UserSchema)