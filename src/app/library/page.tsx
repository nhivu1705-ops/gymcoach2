import { LibraryPageHeader } from "@/features/library/LibraryHeader";
import { LibraryBrowser } from "@/features/library/LibraryBrowser";
import { RoutineBuilder } from "@/features/routine/RoutineBuilder";
import { EXERCISES } from "@/data/exercises";
import { PlateCalculator } from "@/features/library/PlateCalculator";
import { BeginnerPlan } from "@/features/library/BeginnerPlan";

export default function LibraryPage() {
  const aiCount = EXERCISES.filter((e) => e.aiSupported).length;
  return (
    <>
      <LibraryPageHeader aiCount={aiCount} />
      <div className="flex flex-col gap-5 p-5 md:p-8">
        <div id="lib-plan" className="scroll-mt-6">
          <BeginnerPlan />
        </div>
        <PlateCalculator />
        <LibraryBrowser exercises={EXERCISES} />
        <div id="tu-tao-buoi-tap" className="mt-8 scroll-mt-6">
          <RoutineBuilder library={EXERCISES} />
        </div>
      </div>
    </>
  );
}
