import React from 'react';

interface LayerBadgeSidebarProps {
  layerNumber: number;
  title: string;
  subtitle: string;
  bgClass: string;
}

export const LayerBadgeSidebar: React.FC<LayerBadgeSidebarProps> = ({
  layerNumber,
  title,
  subtitle,
  bgClass,
}) => {
  return (
    <div
      className={`${bgClass} text-white px-3.5 py-3 lg:w-36 xl:w-40 shrink-0 flex flex-col justify-start rounded-t-[10px] lg:rounded-t-none lg:rounded-l-[10px]`}
    >
      <div className="text-2xl font-extrabold leading-none mb-1.5">
        {layerNumber}
      </div>
      <div className="text-[11px] font-extrabold uppercase tracking-wide leading-tight">
        {title}
      </div>
      <div className="text-[10.5px] text-white/90 leading-snug mt-1.5 font-medium">
        {subtitle}
      </div>
    </div>
  );
};
