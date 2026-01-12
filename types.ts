
import React from 'react';

export interface TechStackItem {
  name: string;
  color: string;
  icon: string;
}

export interface SectionProps {
  id: string;
  title: string;
  children: React.ReactNode;
}