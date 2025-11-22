import React from 'react';
import {
  User, Briefcase, Zap, Crown, Shield, Smile, Gem, Rocket, Leaf, Code,
  Dumbbell, Sprout, Lock, Sparkles, Cpu, Wallet, Globe, Coffee, Music, Camera,
  Brain, Lightbulb, Flame, Star
} from 'lucide-react';

export const getIconComponent = (iconId: string) => {
  switch (iconId) {
    case 'Leaf': return Leaf;
    case 'Cpu': return Cpu;
    case 'Gem': return Gem;
    case 'Dumbbell': return Dumbbell;
    case 'Shield': return Shield;
    case 'Sprout': return Sprout;
    case 'Lock': return Lock;
    case 'Sparkles': return Sparkles;
    case 'Briefcase': return Briefcase;
    case 'Rocket': return Rocket;
    case 'Wallet': return Wallet;
    case 'Zap': return Zap;
    case 'Crown': return Crown;
    case 'Code': return Code;
    case 'Globe': return Globe;
    case 'Coffee': return Coffee;
    case 'Music': return Music;
    case 'Camera': return Camera;
    case 'Brain': return Brain;
    case 'Lightbulb': return Lightbulb;
    case 'Flame': return Flame;
    case 'Star': return Star;
    default: return User;
  }
};

interface IconAvatarProps {
  iconId: string;
  size?: number;
  className?: string;
}

export const IconAvatar: React.FC<IconAvatarProps> = ({ iconId, size = 24, className = "" }) => {
  const Icon = getIconComponent(iconId);
  return <Icon size={size} className={className} />;
};