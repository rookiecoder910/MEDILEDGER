import React, { useState } from 'react';
import { ArrowRight, CheckCircle, Clock, Upload, FileText } from 'lucide-react';

export default function WorkflowDemo() {
  const [currentStep, setCurrentStep] = useState(1);
  
  const steps = [
    {
      id: 1,
      title: "Doctor Sends Request",
      description: "Doctor requests access to patient's medical records",
      icon: FileText,
      color: "bg-blue-500"
    },
    {
      id: 2,
      title: "Patient Reviews Request",
      description: "Patient sees the request in their dashboard",
      icon: Clock,
      color: "bg-yellow-500"
    },
    {
      id: 3,
      title: "Patient Approves",
      description: "Patient clicks approve and uploads the document",
      icon: CheckCircle,
      color: "bg-green-500"
    },
    {
      id: 4,
      title: "Document Shared",
      description: "Document appears in doctor's dashboard for download",
      icon: Upload,
      color: "bg-cyan-500"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mb-4">
            MediLedger Workflow Demo
          </h1>
          <p className="text-gray-400 text-lg">
            See how doctors request and receive patient documents securely
          </p>
        </div>

        {/* Workflow Steps */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = currentStep >= step.id;
            const isCurrent = currentStep === step.id;
            
            return (
              <div key={step.id} className="relative">
                <div className={`p-6 rounded-2xl border ${
                  isActive 
                    ? 'border-cyan-400 bg-cyan-400/10' 
                    : 'border-gray-600 bg-gray-800/50'
                } transition-all duration-500`}>
                  <div className={`w-12 h-12 rounded-full ${
                    isActive ? step.color : 'bg-gray-600'
                  } flex items-center justify-center mb-4 mx-auto transition-all duration-500`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  
                  <h3 className={`text-lg font-semibold mb-2 text-center ${
                    isActive ? 'text-white' : 'text-gray-500'
                  }`}>
                    {step.title}
                  </h3>
                  
                  <p className={`text-sm text-center ${
                    isActive ? 'text-gray-300' : 'text-gray-600'
                  }`}>
                    {step.description}
                  </p>
                  
                  {isCurrent && (
                    <div className="absolute -top-2 -right-2 w-4 h-4 bg-cyan-400 rounded-full animate-pulse" />
                  )}
                </div>
                
                {/* Arrow */}
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                    <ArrowRight className={`w-6 h-6 ${
                      currentStep > step.id ? 'text-cyan-400' : 'text-gray-600'
                    }`} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Demo Controls */}
        <div className="text-center space-x-4">
          <button
            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
            disabled={currentStep === 1}
            className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            Previous Step
          </button>
          
          <button
            onClick={() => setCurrentStep(Math.min(4, currentStep + 1))}
            disabled={currentStep === 4}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            Next Step
          </button>
          
          <button
            onClick={() => setCurrentStep(1)}
            className="px-6 py-3 border border-cyan-400 text-cyan-400 rounded-lg hover:bg-cyan-400/10 transition"
          >
            Reset Demo
          </button>
        </div>

        {/* Current Step Details */}
        <div className="mt-12 p-8 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
          <h2 className="text-2xl font-bold text-cyan-400 mb-4">
            Step {currentStep}: {steps[currentStep - 1].title}
          </h2>
          
          <div className="space-y-4 text-gray-300">
            {currentStep === 1 && (
              <div>
                <p className="mb-4">The doctor opens the Hospital Dashboard and clicks "Request Access":</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Enters patient's email address</li>
                  <li>Selects document type (Medical History, Lab Results, etc.)</li>
                  <li>Provides reason for the request</li>
                  <li>Sends the request to the patient</li>
                </ul>
              </div>
            )}
            
            {currentStep === 2 && (
              <div>
                <p className="mb-4">The patient logs into their dashboard and sees:</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>A "Pending Access Requests" section appears</li>
                  <li>Shows doctor's name and hospital</li>
                  <li>Displays requested document type</li>
                  <li>Patient can approve or deny the request</li>
                </ul>
              </div>
            )}
            
            {currentStep === 3 && (
              <div>
                <p className="mb-4">When the patient approves the request:</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Patient clicks "Approve" button</li>
                  <li>System automatically prompts for document upload (or uses existing)</li>
                  <li>Document is marked as "Granted" and shared with the doctor</li>
                  <li>Patient sees the shared document in their "Shared Records"</li>
                </ul>
              </div>
            )}
            
            {currentStep === 4 && (
              <div>
                <p className="mb-4">The approved document appears in the doctor's dashboard:</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Document shows up in "Granted Documents" section</li>
                  <li>Status shows as "Granted" with green checkmark</li>
                  <li>Doctor can click "View & Download" to access the file</li>
                  <li>Secure download link is provided for the medical record</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}