import { useState } from "react";
import { Link } from "wouter";
import { format } from "date-fns";
import { Plus, Users, Calendar, MapPin, ArrowRight, PlaneTakeoff } from "lucide-react";
import { motion } from "framer-motion";
import { useListTrips, TripStage } from "@workspace/api-client-react";
import { useCreateTrip } from "@/hooks/use-trips";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input, Label, Textarea } from "@/components/ui-forms";

function getStageDisplay(stage: string) {
  const map: Record<string, { label: string, color: string }> = {
    [TripStage.interest]: { label: "Gauging Interest", color: "bg-blue-100 text-blue-700 border-blue-200" },
    [TripStage.scheduling]: { label: "Picking Dates", color: "bg-purple-100 text-purple-700 border-purple-200" },
    [TripStage.destination]: { label: "Voting on Location", color: "bg-pink-100 text-pink-700 border-pink-200" },
    [TripStage.booking]: { label: "Time to Book!", color: "bg-orange-100 text-orange-700 border-orange-200" },
    [TripStage.in_trip]: { label: "On the Trip!", color: "bg-green-100 text-green-700 border-green-200" },
    [TripStage.completed]: { label: "Completed", color: "bg-gray-100 text-gray-700 border-gray-200" },
  };
  return map[stage] || { label: stage, color: "bg-gray-100 text-gray-700" };
}

export default function Home() {
  const { data: trips, isLoading } = useListTrips();
  const createTrip = useCreateTrip();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [formData, setFormData] = useState({ name: "", description: "", organizerName: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createTrip.mutate({ data: formData }, {
      onSuccess: () => {
        setIsDialogOpen(false);
        setFormData({ name: "", description: "", organizerName: "" });
      }
    });
  };

  return (
    <Layout>
      <div className="flex flex-col gap-12 pb-20">
        
        {/* Hero Section */}
        <section className="relative rounded-3xl overflow-hidden glass-panel border-0">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/90 to-secondary/90 mix-blend-multiply z-10" />
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Warm abstract sunset" 
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="relative z-20 px-8 py-16 md:py-24 text-center max-w-3xl mx-auto flex flex-col items-center">
            <span className="inline-block py-1.5 px-4 rounded-full bg-white/20 text-white font-medium text-sm backdrop-blur-md border border-white/30 mb-6">
              This trip finally made it out of the group chat ✈️
            </span>
            <h1 className="text-4xl md:text-6xl font-display font-extrabold text-white mb-6 leading-tight">
              Stop wishing.<br />Start packing.
            </h1>
            <p className="text-lg md:text-xl text-white/90 mb-10 font-medium">
              The easiest way to plan group travel with your friends. 
              Vote on dates, pick destinations, and track bookings all in one place.
            </p>
            
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="h-14 px-8 text-lg font-bold rounded-2xl bg-white text-primary hover:bg-white/90 hover:scale-105 transition-all shadow-xl shadow-black/10">
                  <Plus className="w-5 h-5 mr-2" /> Start a New Trip
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px] rounded-3xl p-6">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-display font-bold">Where to next?</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Trip Name</Label>
                    <Input 
                      id="name" 
                      placeholder="e.g. Summer in Tulum 🏖️" 
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="organizer">Your Name</Label>
                    <Input 
                      id="organizer" 
                      placeholder="e.g. Sarah" 
                      value={formData.organizerName}
                      onChange={e => setFormData({...formData, organizerName: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="desc">Description (Optional)</Label>
                    <Textarea 
                      id="desc" 
                      placeholder="What's the vibe of this trip?" 
                      value={formData.description}
                      onChange={e => setFormData({...formData, description: e.target.value})}
                    />
                  </div>
                  <Button type="submit" className="w-full h-12 text-base font-bold rounded-xl" disabled={createTrip.isPending}>
                    {createTrip.isPending ? "Creating..." : "Create Trip"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </section>

        {/* Trips List */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-display font-bold text-foreground">Your Squad Trips</h2>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-64 rounded-3xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : !trips?.length ? (
            <div className="text-center py-20 px-4 bg-white rounded-3xl border-2 border-dashed border-border">
              <div className="w-20 h-20 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <PlaneTakeoff className="w-10 h-10 text-secondary" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">No trips planned yet</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Time to wrangle the group chat! Start a new trip to begin deciding on dates and destinations.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trips.map((trip, idx) => {
                const stageInfo = getStageDisplay(trip.stage);
                
                return (
                  <Link key={trip.id} href={`/trip/${trip.id}`}>
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="group bg-white rounded-3xl p-6 border border-border shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 cursor-pointer flex flex-col h-full hover:-translate-y-1"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${stageInfo.color}`}>
                          {stageInfo.label}
                        </span>
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                      
                      <h3 className="text-2xl font-display font-bold text-foreground mb-2 line-clamp-1 group-hover:text-primary transition-colors">
                        {trip.name}
                      </h3>
                      
                      <p className="text-muted-foreground text-sm line-clamp-2 mb-6 flex-1">
                        {trip.description || "Organized by " + trip.organizerName}
                      </p>
                      
                      <div className="flex items-center gap-4 text-sm font-medium text-foreground bg-muted/50 p-3 rounded-2xl">
                        <div className="flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-muted-foreground" />
                          <span>{trip.memberCount} <span className="text-muted-foreground font-normal">in</span></span>
                        </div>
                        {trip.destination ? (
                          <div className="flex items-center gap-1.5 truncate">
                            <MapPin className="w-4 h-4 text-muted-foreground shrink-0" />
                            <span className="truncate">{trip.destination}</span>
                          </div>
                        ) : trip.startDate ? (
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            <span>{format(new Date(trip.startDate), 'MMM d')}</span>
                          </div>
                        ) : null}
                      </div>
                    </motion.div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
}
