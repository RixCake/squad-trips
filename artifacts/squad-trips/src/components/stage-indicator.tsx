import { Check, Plane, CalendarDays, MapPin, CreditCard, PartyPopper } from "lucide-react";
import { TripStage } from "@workspace/api-client-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const STAGES = [
  { id: TripStage.interest, label: "Interest", icon: PartyPopper },
  { id: TripStage.scheduling, label: "Dates", icon: CalendarDays },
  { id: TripStage.destination, label: "Destination", icon: MapPin },
  { id: TripStage.booking, label: "Booking", icon: CreditCard },
  { id: TripStage.in_trip, label: "Trip!", icon: Plane },
];

export function StageIndicator({ currentStage }: { currentStage: string }) {
  const currentIndex = STAGES.findIndex(s => s.id === currentStage) >= 0 
    ? STAGES.findIndex(s => s.id === currentStage) 
    : STAGES.length; // completed

  return (
    <div className="w-full py-6">
      <div className="relative flex items-center justify-between w-full">
        {/* Background track */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1.5 bg-muted rounded-full overflow-hidden">
          {/* Active track */}
          <div 
            className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-700 ease-out"
            style={{ width: `${(currentIndex / (STAGES.length - 1)) * 100}%` }}
          />
        </div>

        {STAGES.map((stage, idx) => {
          const isPast = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const Icon = stage.icon;

          return (
            <div key={stage.id} className="relative flex flex-col items-center gap-2 z-10">
              <div 
                className={cn(
                  "w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border-4 transition-all duration-300",
                  isPast ? "bg-primary border-white text-white shadow-md" : 
                  isCurrent ? "bg-white border-secondary text-secondary shadow-lg shadow-secondary/20 scale-110" : 
                  "bg-white border-muted text-muted-foreground"
                )}
              >
                {isPast ? <Check className="w-5 h-5 sm:w-6 sm:h-6" /> : <Icon className="w-4 h-4 sm:w-5 sm:h-5" />}
              </div>
              <span 
                className={cn(
                  "absolute top-full mt-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors",
                  isCurrent ? "text-secondary" : isPast ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
