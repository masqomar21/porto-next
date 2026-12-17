import { Schema, Document, models, model } from 'mongoose';

export interface NavLink {
  label: string;
  href: string;
  type?: 'section' | 'page';
  visible?: boolean;
}

export interface INavbar extends Document {
  title: string;
  imageUrl: string;
  darkImageUrl: string;
  sectionOrder: string[];
  navLinks?: NavLink[];
  updatedAt: Date;
}

const NavbarSchema = new Schema<INavbar>(
  {
    title: { type: String, default: 'My Portfolio' },
    imageUrl: { type: String, default: '' },
    darkImageUrl: { type: String, default: '' },
    sectionOrder: {
      type: [String],
      default: [
        'hero',
        'about',
        'experience',
        'skills',
        'projects',
        'blog',
        'media',
        'faq',
        'contact',
      ],
    },
    navLinks: {
      type: [
        {
          label: { type: String, required: true },
          href: { type: String, required: true },
          type: { type: String, enum: ['section', 'page'], default: 'page' },
          visible: { type: Boolean, default: true },
          _id: false,
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

if (models.Navbar) {
  delete (models as any).Navbar;
}
const Navbar = model<INavbar>('Navbar', NavbarSchema);
export default Navbar;
