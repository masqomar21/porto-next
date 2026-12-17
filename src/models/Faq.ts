import { Schema, Document, models, model } from "mongoose";

export interface IFaqItem {
  question: string;
  answer: string;
}

export interface IFaq extends Document {
  eyebrow: string;
  heading: string;
  description: string;
  items: IFaqItem[];
  updatedAt: Date;
}

const FaqItemSchema = new Schema<IFaqItem>(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const FaqSchema = new Schema<IFaq>(
  {
    eyebrow: { type: String, default: "Frequently Asked" },
    heading: { type: String, default: "Working together, answered" },
    description: {
      type: String,
      default:
        "Common questions about services, technology choices, availability and how an engagement starts.",
    },
    items: { type: [FaqItemSchema], default: [] },
  },
  { timestamps: true }
);

const Faq = models.Faq || model<IFaq>("Faq", FaqSchema);
export default Faq;
