import { useState } from "react";
import { useRoute } from "wouter";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CheckCircle2, Plus, Calendar as CalIcon, MapPin, 
  CreditCard, Plane, UserPlus, Info, ThumbsUp, AlertTriangle
} from "lucide-react";
import { 
  useGetTrip, useUpdateTrip, useInviteMember, 
  useUpdateMemberRsvp, useUpdateMemberBooking, 
  useAddDestination, useVoteForDestination, useConfirmDestination,
  TripStage, RsvpStatus, BookingStatus
} from "@workspace/api-client-react";

import { Layout } from "@/components/layout";
import { StageIndicator } from "@/components/stage-indicator";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui-forms";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

// Helper components for each stage
function InterestView({ trip }: { trip: any }) {
  const inviteMutation = useInviteMember();
  const rsvpMutation = useUpdateMemberRsvp();
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "" });

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    inviteMutation.mutate({ tripId: trip.id, data: formData }, {
      onSuccess: () => {
        setIsOpen(false);
        setFormData({ name: "", email: "", phone: "" });
      }
    });
  };

  const handleRsvp = (memberId: number, status: any) => {
    rsvpMutation.mutate({ tripId: trip.id, memberId, data: { rsvpStatus: status } });
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-border shadow-sm">
        <div>
          <h3 className="text-xl font-display font-bold">Who's Coming?</h3>
          <p className="text-muted-foreground">Invite friends and collect RSVPs to see how big the house needs to be.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl font-bold bg-primary/10 text-primary hover:bg-primary hover:text-white border border-primary/20">
              <UserPlus className="w-4 h-4 mr-2" /> Invite Friend
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-3xl p-6">
            <DialogHeader>
              <DialogTitle className="font-display text-2xl">Invite to Squad</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleInvite} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Mike" />
              </div>
              <div className="space-y-2">
                <Label>Phone (Optional)</Label>
                <Input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="For SMS updates" />
              </div>
              <Button type="submit" className="w-full h-12 rounded-xl text-base font-bold" disabled={inviteMutation.isPending}>
                Send Invite
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {trip.members?.map((m: any) => (
          <div key={m.id} className="bg-white p-5 rounded-2xl border border-border flex flex-col gap-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-secondary/20 to-primary/20 flex items-center justify-center text-xl font-bold text-primary border border-primary/20">
                {m.name.charAt(0)}
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-foreground flex items-center gap-2">
                  {m.name} 
                  {m.isOrganizer && <span className="text-[10px] bg-accent/20 text-accent-foreground px-2 py-0.5 rounded-full uppercase tracking-wider">Organizer</span>}
                </h4>
                <p className="text-sm text-muted-foreground">{m.phone || "No contact info"}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-2 bg-muted/50 p-1.5 rounded-xl">
              <button 
                onClick={() => handleRsvp(m.id, RsvpStatus.yes)}
                className={`py-1.5 text-xs font-bold rounded-lg transition-colors ${m.rsvpStatus === RsvpStatus.yes ? 'bg-green-100 text-green-700 shadow-sm' : 'text-muted-foreground hover:bg-black/5'}`}
              >
                In
              </button>
              <button 
                onClick={() => handleRsvp(m.id, RsvpStatus.maybe)}
                className={`py-1.5 text-xs font-bold rounded-lg transition-colors ${m.rsvpStatus === RsvpStatus.maybe ? 'bg-yellow-100 text-yellow-700 shadow-sm' : 'text-muted-foreground hover:bg-black/5'}`}
              >
                Maybe
              </button>
              <button 
                onClick={() => handleRsvp(m.id, RsvpStatus.no)}
                className={`py-1.5 text-xs font-bold rounded-lg transition-colors ${m.rsvpStatus === RsvpStatus.no ? 'bg-red-100 text-red-700 shadow-sm' : 'text-muted-foreground hover:bg-black/5'}`}
              >
                Out
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SchedulingView({ trip }: { trip: any }) {
  return (
    <div className="bg-white p-8 rounded-3xl border border-border shadow-sm text-center py-20 animate-in fade-in duration-500">
      <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
        <CalIcon className="w-10 h-10" />
      </div>
      <h3 className="text-2xl font-display font-bold mb-3">Syncing Calendars...</h3>
      <p className="text-muted-foreground max-w-md mx-auto mb-8">
        Members are voting on dates. In a full implementation, this view contains a multi-select calendar highlighting overlapping availability.
      </p>
      <Button variant="outline" className="rounded-xl border-2">Mock: Set Dates to July 10-15</Button>
    </div>
  );
}

function DestinationView({ trip }: { trip: any }) {
  const addDestMutation = useAddDestination();
  const voteMutation = useVoteForDestination();
  const confirmMutation = useConfirmDestination();
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", description: "", imageUrl: "" });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addDestMutation.mutate({ tripId: trip.id, data: formData }, {
      onSuccess: () => {
        setIsOpen(false);
        setFormData({ name: "", description: "", imageUrl: "" });
      }
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-border shadow-sm">
        <div>
          <h3 className="text-xl font-display font-bold">Where are we going?</h3>
          <p className="text-muted-foreground">Add options and let the squad vote.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl font-bold bg-primary text-white shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" /> Add Option
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-3xl p-6">
            <DialogHeader>
              <DialogTitle className="font-display text-2xl">Suggest Destination</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Location Name</Label>
                <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Tokyo, Mexico City..." />
              </div>
              <div className="space-y-2">
                <Label>Pitch (Why here?)</Label>
                <Textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Tacos, beaches, vibes..." />
              </div>
              <div className="space-y-2">
                <Label>Image URL (Optional)</Label>
                <Input value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} placeholder="https://unsplash.com/..." />
              </div>
              <Button type="submit" className="w-full h-12 rounded-xl text-base font-bold" disabled={addDestMutation.isPending}>
                Add to Ballot
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {trip.destinations?.length === 0 && (
          <div className="col-span-full py-12 text-center border-2 border-dashed border-border rounded-3xl">
            <p className="text-muted-foreground">No destinations added yet. Pitch an idea!</p>
          </div>
        )}
        {trip.destinations?.map((d: any) => (
          <div key={d.id} className="bg-white rounded-3xl overflow-hidden border border-border shadow-md hover:shadow-xl transition-all flex flex-col group">
            <div className="h-48 relative overflow-hidden bg-muted">
              <img 
                src={d.imageUrl || `${import.meta.env.BASE_URL}images/placeholder-dest.png`} 
                alt={d.name} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-1.5 font-bold text-sm shadow-sm">
                <ThumbsUp className="w-4 h-4 text-primary" /> {d.voteCount}
              </div>
            </div>
            <div className="p-5 flex flex-col flex-1">
              <h4 className="font-display text-xl font-bold mb-1">{d.name}</h4>
              <p className="text-muted-foreground text-sm flex-1 mb-6">{d.description}</p>
              
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1 rounded-xl border-2 hover:bg-primary/5 hover:text-primary hover:border-primary/30"
                  onClick={() => voteMutation.mutate({ tripId: trip.id, destinationId: d.id, data: { memberId: trip.members?.[0]?.id || 1, memberName: "Demo User" }})}
                >
                  Vote
                </Button>
                <Button 
                  className="rounded-xl bg-secondary hover:bg-secondary/90 text-white"
                  onClick={() => confirmMutation.mutate({ tripId: trip.id, destinationId: d.id })}
                >
                  <CheckCircle2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BookingView({ trip }: { trip: any }) {
  const bookingMutation = useUpdateMemberBooking();

  const handleBooking = (memberId: number, status: any) => {
    bookingMutation.mutate({ tripId: trip.id, memberId, data: { bookingStatus: status } });
  };

  const fullyBookedCount = trip.members?.filter((m:any) => m.bookingStatus === BookingStatus.fully_booked).length || 0;
  const totalIn = trip.members?.filter((m:any) => m.rsvpStatus === RsvpStatus.yes).length || 0;
  const progress = totalIn > 0 ? (fullyBookedCount / totalIn) * 100 : 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-gradient-to-br from-primary to-secondary p-8 rounded-3xl text-white shadow-lg shadow-primary/20 relative overflow-hidden">
        <div className="relative z-10">
          <h3 className="text-2xl font-display font-bold mb-2">Booking Status</h3>
          <p className="text-white/80 mb-6 max-w-lg">Track who's actually put money down. Don't be the last one to book flights!</p>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm font-bold">
              <span>{fullyBookedCount} of {totalIn} fully booked</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full h-3 bg-black/20 rounded-full overflow-hidden">
              <div className="h-full bg-white transition-all duration-1000" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
        <CreditCard className="absolute -right-4 -bottom-4 w-48 h-48 text-white/10 -rotate-12 pointer-events-none" />
      </div>

      <div className="bg-white rounded-3xl border border-border shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border bg-muted/20">
          <h4 className="font-bold text-lg">Member Tracking</h4>
        </div>
        <div className="divide-y divide-border">
          {trip.members?.filter((m:any) => m.rsvpStatus === RsvpStatus.yes).map((m: any) => (
            <div key={m.id} className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-muted/10 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                  {m.name.charAt(0)}
                </div>
                <span className="font-bold">{m.name}</span>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {[
                  { id: BookingStatus.not_booked, label: "Not Booked" },
                  { id: BookingStatus.flight_booked, label: "Flights" },
                  { id: BookingStatus.hotel_booked, label: "Hotel" },
                  { id: BookingStatus.fully_booked, label: "All Set!" }
                ].map(status => (
                  <button
                    key={status.id}
                    onClick={() => handleBooking(m.id, status.id)}
                    className={`px-3 py-1.5 text-xs sm:text-sm font-bold rounded-xl transition-all ${
                      m.bookingStatus === status.id 
                        ? status.id === BookingStatus.fully_booked ? 'bg-green-100 text-green-700 shadow-sm' : 'bg-primary text-white shadow-sm'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    }`}
                  >
                    {status.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function InTripView({ trip }: { trip: any }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
      <div className="col-span-full bg-gradient-to-r from-accent to-secondary p-8 rounded-3xl text-white shadow-lg flex items-center justify-between">
        <div>
          <h3 className="text-3xl font-display font-black mb-2">You're in {trip.destination || "vacation mode"}! 🏖️</h3>
          <p className="text-white/90 text-lg">Have a great trip. Try not to lose anyone.</p>
        </div>
        <PartyPopper className="w-16 h-16 text-white/50 hidden sm:block" />
      </div>

      <div className="bg-white p-6 rounded-3xl border border-border shadow-sm">
        <div className="flex items-center gap-2 mb-4 text-primary">
          <AlertTriangle className="w-5 h-5" />
          <h4 className="font-bold text-lg">Trip Alerts</h4>
        </div>
        <ul className="space-y-4">
          <li className="p-4 bg-orange-50 border border-orange-100 rounded-2xl">
            <p className="font-bold text-orange-800 text-sm mb-1">Check-in Reminder</p>
            <p className="text-orange-700 text-sm">Delta flight DL492 checks in opens in 2 hours.</p>
          </li>
          <li className="p-4 bg-blue-50 border border-blue-100 rounded-2xl">
            <p className="font-bold text-blue-800 text-sm mb-1">Dinner Reservation</p>
            <p className="text-blue-700 text-sm">Pujol at 8:00 PM tonight. Dress code: smart casual.</p>
          </li>
        </ul>
      </div>

      <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-border shadow-sm flex flex-col items-center justify-center py-16 text-center">
        <Info className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
        <h4 className="font-bold text-xl mb-2 text-foreground">Live Split/Expenses Placeholder</h4>
        <p className="text-muted-foreground max-w-md">
          In a full implementation, this area would show shared expenses, live location sharing, and a shared photo album for the squad.
        </p>
      </div>
    </div>
  );
}

export default function TripDetail() {
  const [match, params] = useRoute("/trip/:id");
  const tripId = parseInt(params?.id || "0");
  
  const { data: trip, isLoading, error } = useGetTrip(tripId);
  const updateTrip = useUpdateTrip();

  if (isLoading) return <Layout><div className="h-[60vh] flex items-center justify-center"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div></Layout>;
  if (error || !trip) return <Layout><div className="text-center py-20"><h2 className="text-2xl font-bold">Trip not found</h2></div></Layout>;

  const stageOrder = [TripStage.interest, TripStage.scheduling, TripStage.destination, TripStage.booking, TripStage.in_trip];
  
  const advanceStage = () => {
    const currentIndex = stageOrder.indexOf(trip.stage);
    if (currentIndex < stageOrder.length - 1) {
      updateTrip.mutate({ tripId, data: { stage: stageOrder[currentIndex + 1] }});
    }
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto flex flex-col gap-8 pb-20">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="inline-block px-3 py-1 bg-white border border-border rounded-full text-xs font-bold text-muted-foreground mb-3 shadow-sm">
              Organized by {trip.organizerName}
            </span>
            <h1 className="text-4xl md:text-5xl font-display font-extrabold text-foreground tracking-tight">
              {trip.name}
            </h1>
            <div className="flex flex-wrap items-center gap-4 mt-4 text-sm font-medium text-muted-foreground">
              {trip.destination && (
                <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-border shadow-sm">
                  <MapPin className="w-4 h-4 text-primary" /> {trip.destination}
                </div>
              )}
              {trip.startDate && (
                <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-border shadow-sm">
                  <CalIcon className="w-4 h-4 text-primary" /> 
                  {format(new Date(trip.startDate), 'MMM d')} - {trip.endDate ? format(new Date(trip.endDate), 'MMM d') : '?'}
                </div>
              )}
            </div>
          </div>
          
          {trip.stage !== TripStage.in_trip && (
            <Button 
              onClick={advanceStage} 
              disabled={updateTrip.isPending}
              className="rounded-xl h-12 px-6 font-bold shadow-md hover:shadow-lg transition-all"
            >
              Advance to Next Stage <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>

        {/* Progress Tracker */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-border">
          <StageIndicator currentStage={trip.stage} />
        </div>

        {/* Dynamic Content based on stage */}
        <AnimatePresence mode="wait">
          <motion.div
            key={trip.stage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {trip.stage === TripStage.interest && <InterestView trip={trip} />}
            {trip.stage === TripStage.scheduling && <SchedulingView trip={trip} />}
            {trip.stage === TripStage.destination && <DestinationView trip={trip} />}
            {trip.stage === TripStage.booking && <BookingView trip={trip} />}
            {trip.stage === TripStage.in_trip && <InTripView trip={trip} />}
          </motion.div>
        </AnimatePresence>

      </div>
    </Layout>
  );
}

// Add ArrowRight as it was missing from imports but used above
import { ArrowRight } from "lucide-react";
