import { Calculator } from '@/components/calculator/Calculator';

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-white via-background to-secondary/30">
      <div className="w-full max-w-4xl flex flex-col items-center gap-12">
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-extrabold text-primary tracking-tight font-headline">
            CalcQuick
          </h1>
          <p className="text-muted-foreground text-lg max-w-md mx-auto font-medium">
            Perform complex calculations with simplicity and style. Designed for precision.
          </p>
        </div>
        
        <div className="w-full flex justify-center items-center">
          <Calculator />
        </div>

        <footer className="mt-8 text-muted-foreground/60 text-sm font-medium">
          Built with precision • {new Date().getFullYear()}
        </footer>
      </div>
    </main>
  );
}