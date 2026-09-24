import React from 'react';
import { ThemeConfig } from '@/types';

interface ThemeCustomizerProps {
  themeConfig: ThemeConfig;
  onChange: (config: ThemeConfig) => void;
}

const fontOptions = [
  { label: 'Inter', value: "'Inter', sans-serif" },
  { label: 'Roboto', value: "'Roboto', sans-serif" },
  { label: 'Open Sans', value: "'Open Sans', sans-serif" },
];

const headingFontOptions = [
  { label: 'Inter', value: "'Inter', sans-serif" },
  { label: 'Merriweather', value: "'Merriweather', serif" },
  { label: 'Playfair Display', value: "'Playfair Display', serif" },
];

export const ThemeCustomizer: React.FC<ThemeCustomizerProps> = ({ themeConfig, onChange }) => {
  const handleChange = (key: keyof ThemeConfig, value: string) => {
    onChange({ ...themeConfig, [key]: value });
  };

  return (
    <div className="flex flex-col gap-6 p-4 bg-white rounded-lg shadow border border-gray-200">
      <h3 className="text-lg font-medium text-gray-900">Theme Customization</h3>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Primary Color</label>
          <div className="flex items-center gap-2">
            <input 
              type="color" 
              value={themeConfig.primaryColor} 
              onChange={(e) => handleChange('primaryColor', e.target.value)}
              className="h-8 w-8 rounded border border-gray-300 cursor-pointer"
            />
            <span className="text-sm text-gray-500">{themeConfig.primaryColor}</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Secondary Color</label>
          <div className="flex items-center gap-2">
            <input 
              type="color" 
              value={themeConfig.secondaryColor} 
              onChange={(e) => handleChange('secondaryColor', e.target.value)}
              className="h-8 w-8 rounded border border-gray-300 cursor-pointer"
            />
            <span className="text-sm text-gray-500">{themeConfig.secondaryColor}</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Background</label>
          <div className="flex items-center gap-2">
            <input 
              type="color" 
              value={themeConfig.backgroundColor} 
              onChange={(e) => handleChange('backgroundColor', e.target.value)}
              className="h-8 w-8 rounded border border-gray-300 cursor-pointer"
            />
            <span className="text-sm text-gray-500">{themeConfig.backgroundColor}</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Text Color</label>
          <div className="flex items-center gap-2">
            <input 
              type="color" 
              value={themeConfig.textColor} 
              onChange={(e) => handleChange('textColor', e.target.value)}
              className="h-8 w-8 rounded border border-gray-300 cursor-pointer"
            />
            <span className="text-sm text-gray-500">{themeConfig.textColor}</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Body Font</label>
          <select 
            value={themeConfig.fontFamily}
            onChange={(e) => handleChange('fontFamily', e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm border"
          >
            {fontOptions.map(font => (
              <option key={font.value} value={font.value}>{font.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Heading Font</label>
          <select 
            value={themeConfig.headingFontFamily}
            onChange={(e) => handleChange('headingFontFamily', e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm border"
          >
            {headingFontOptions.map(font => (
              <option key={font.value} value={font.value}>{font.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Font Size</label>
          <select 
            value={themeConfig.fontSize}
            onChange={(e) => handleChange('fontSize', e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm border"
          >
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
          </select>
        </div>
      </div>
    </div>
  );
};
