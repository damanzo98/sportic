"use client"

import React from "react";
import BentoDashboardLayout from '@/components/BentoDashboardLayout';
import RehabProfile from '@/components/RehabProfile';

export default function DemoPage() {
  return (
    <BentoDashboardLayout>
      <div className="h-full">
        <RehabProfile playerName="Marco Riva" />
      </div>
    </BentoDashboardLayout>
  );
}
