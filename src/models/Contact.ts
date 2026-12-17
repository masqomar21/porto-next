import { Schema, Document, models, model } from 'mongoose';

export interface ISocialLink {
  platform: string;
  url: string;
  icon: string;
}

export interface IContact extends Document {
  email: string;
  phone?: string;
  address?: string;
  addressLocality?: string;
  addressRegion?: string;
  postalCode?: string;
  addressCountry?: string;
  socialLinks: ISocialLink[];
  updatedAt: Date;
}

const SocialLinkSchema = new Schema<ISocialLink>({
  platform: { type: String, required: true },
  url: { type: String, required: true },
  icon: { type: String, required: true },
}, { _id: false });

const ContactSchema = new Schema<IContact>(
  {
    email: { type: String, default: '' },
    // Public contact details — used by footer, Contact section and JSON-LD.
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
    addressLocality: { type: String, default: '' },
    addressRegion: { type: String, default: '' },
    postalCode: { type: String, default: '' },
    addressCountry: { type: String, default: 'ID' },
    socialLinks: { type: [SocialLinkSchema], default: [] },
  },
  { timestamps: true }
);

const Contact = models.Contact || model<IContact>('Contact', ContactSchema);
export default Contact;
