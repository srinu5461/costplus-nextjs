'use client'
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCMS } from '@/context/CMSContext';
import { QuoteModal } from './QuoteModal';
import { categoryToSlug } from '@/utils/slugify';
import { buildCategoryTree } from '@/utils/categoryTree';
import { SquareLogoWhite } from './SquareLogo';

export function Footer() {
  return <footer><div>Footer</div></footer>
}
