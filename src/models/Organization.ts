import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const organizationSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

export type Organization = InferSchemaType<typeof organizationSchema>;

const OrganizationModel =
  (mongoose.models.Organization as Model<Organization> | undefined) ??
  mongoose.model<Organization>("Organization", organizationSchema);

export default OrganizationModel;
