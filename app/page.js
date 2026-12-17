'use client';

import { FormProvider } from './components/context/FormContext';
import MultiStepForm from './components/MultiStepForm';
import Header from './components/ui/Header';

export default function Home() {

  return (
    <div className="min-h-screen">
      <FormProvider>
        <Header />
        <div className="p-6 max-w-7xl mx-auto">
          <MultiStepForm />
        </div>
      </FormProvider>
    </div>
  );
}