import { ImageIcon } from '@sanity/icons/Image'
import { defineField, defineType } from 'sanity'
import { altField, ordreField } from './fields'

/**
 * One image of the home page carousel, the 3D ring under the introduction. Cards show upright
 * (4:5); the one in front widens to 16:9.
 */
export const homeFrame = defineType({
  name: 'homeFrame',
  title: 'Image (Accueil)',
  type: 'document',
  icon: ImageIcon,
  fields: [
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      description: 'Affichée en portrait (4:5), puis en paysage (16:9) quand elle passe devant. Une image paysage convient le mieux. Le point focal (hotspot) choisit ce qui reste visible en portrait.',
      options: { hotspot: true },
      fields: [altField('Par défaut : le titre.')],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'caption',
      title: 'Titre',
      type: 'string',
      description: 'Ex. Back to the Present!, Fashion film — LAQUAN SMITH. Ne s’affiche pas sur le site : sert de texte alternatif par défaut et de nom dans le Studio.',
      validation: (Rule) => Rule.required(),
    }),
    ordreField('dans le carrousel'),
  ],
  preview: {
    select: { title: 'caption', media: 'image' },
  },
  orderings: [{ title: 'Ordre', name: 'ordreAsc', by: [{ field: 'ordre', direction: 'asc' }] }],
})
