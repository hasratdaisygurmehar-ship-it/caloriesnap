
'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Camera, RefreshCw, Zap, Loader2, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { analyzeMeal, type AnalyzeMealOutput } from '@/ai/flows/analyze-meal-flow';
import { toast } from '@/hooks/use-toast';
import { useFirestore, useUser, setDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';

interface MealScannerProps {
  onAnalysisComplete?: (data: AnalyzeMealOutput, photoUri: string) => void;
}

export const MealScanner: React.FC<MealScannerProps> = ({ onAnalysisComplete }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { user } = useUser();
  const db = useFirestore();

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
      }
    };

    getCameraPermission();
  }, []);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUri = canvas.toDataURL('image/jpeg');
        setCapturedPhoto(dataUri);
      }
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCapturedPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!capturedPhoto) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeMeal({ photoDataUri: capturedPhoto });
      
      if (user && db) {
        // Save to Firestore securely under /users/{userId}/mealEntries
        const mealEntryRef = doc(collection(db, 'users', user.uid, 'mealEntries'));
        const summaryRef = doc(collection(db, 'users', user.uid, 'mealEntries', mealEntryRef.id, 'mealNutrientSummaries'), 'summary');
        
        const mealEntryData = {
          id: mealEntryRef.id,
          userId: user.uid,
          captureTimestamp: new Date().toISOString(),
          mealName: result.mealName,
          imageUrl: capturedPhoto,
          mealNutrientSummaryId: summaryRef.id,
        };

        const summaryData = {
          id: summaryRef.id,
          mealEntryId: mealEntryRef.id,
          totalCalories: result.nutrients.totalCalories,
          totalProteinGrams: result.nutrients.totalProteinGrams,
          totalCarbohydratesGrams: result.nutrients.totalCarbohydratesGrams,
          totalFatGrams: result.nutrients.totalFatGrams,
          fiberGrams: result.nutrients.fiberGrams || 0,
          sugarGrams: result.nutrients.sugarGrams || 0,
          sodiumMilligrams: result.nutrients.sodiumMilligrams || 0,
          analysisConfidence: result.confidence,
          // Storing itemized breakdown and reasoning for history recall
          items: result.items,
          reasoning: result.reasoning
        };

        setDocumentNonBlocking(mealEntryRef, mealEntryData, { merge: true });
        setDocumentNonBlocking(summaryRef, summaryData, { merge: true });
        
        toast({
          title: "Meal Analyzed & Saved!",
          description: `Logged: ${result.mealName}`,
        });
      }

      onAnalysisComplete?.(result, capturedPhoto);
      setCapturedPhoto(null);
    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Error',
        description: 'Failed to analyze the meal. Please try again.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetScanner = () => {
    setCapturedPhoto(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="relative aspect-square w-full max-w-md mx-auto overflow-hidden rounded-3xl shadow-xl bg-black">
        {capturedPhoto ? (
          <img src={capturedPhoto} className="w-full h-full object-cover" alt="Captured meal" />
        ) : (
          <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
        )}
        
        {isAnalyzing && (
          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white gap-4">
            <Loader2 className="w-12 h-12 animate-spin text-accent" />
            <p className="font-semibold text-lg animate-pulse">Analyzing Meal...</p>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleFileChange} 
      />

      {hasCameraPermission === false && !capturedPhoto && (
        <Alert variant="destructive" className="max-w-md mx-auto">
          <AlertTitle>Camera Access Denied</AlertTitle>
          <AlertDescription>
            You can still analyze a meal by uploading a photo from your gallery using the icon below.
          </AlertDescription>
        </Alert>
      )}

      <div className="flex justify-center gap-4">
        {!capturedPhoto ? (
          <div className="flex gap-4">
            <Button 
              variant="outline"
              size="lg" 
              className="rounded-full h-16 w-16 shadow-lg border-2 border-primary/20 hover:border-primary/40 hover:bg-primary/5" 
              onClick={() => fileInputRef.current?.click()}
            >
              <ImageIcon className="w-8 h-8 text-primary" />
            </Button>
            <Button 
              size="lg" 
              className="rounded-full h-16 w-16 shadow-lg" 
              onClick={capturePhoto}
              disabled={hasCameraPermission === false}
            >
              <Camera className="w-8 h-8" />
            </Button>
          </div>
        ) : (
          <div className="flex gap-4">
            <Button 
              variant="outline" 
              size="lg" 
              className="rounded-full px-8 shadow-md"
              onClick={resetScanner}
              disabled={isAnalyzing}
            >
              <RefreshCw className="mr-2 w-4 h-4" /> Retake
            </Button>
            <Button 
              size="lg" 
              className="rounded-full px-8 shadow-lg bg-accent text-accent-foreground hover:bg-accent/90"
              onClick={handleAnalyze}
              disabled={isAnalyzing}
            >
              <Zap className="mr-2 w-4 h-4" /> Analyze
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
