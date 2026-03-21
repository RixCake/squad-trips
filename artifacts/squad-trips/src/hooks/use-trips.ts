import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateTrip as useOrvalCreateTrip,
  useUpdateTrip as useOrvalUpdateTrip,
  useInviteMember as useOrvalInviteMember,
  useUpdateMemberRsvp as useOrvalUpdateMemberRsvp,
  useUpdateMemberBooking as useOrvalUpdateMemberBooking,
  useSubmitAvailability as useOrvalSubmitAvailability,
  useAddDestination as useOrvalAddDestination,
  useVoteForDestination as useOrvalVoteForDestination,
  useConfirmDestination as useOrvalConfirmDestination,
  getListTripsQueryKey,
  getGetTripQueryKey,
  getListTripMembersQueryKey,
  getGetTripAvailabilityQueryKey,
  getListDestinationsQueryKey,
} from "@workspace/api-client-react";

// Wrapper hooks that add automatic TanStack Query cache invalidation
// We use the generated Orval hooks but inject the onSuccess callbacks

export function useCreateTrip() {
  const queryClient = useQueryClient();
  return useOrvalCreateTrip({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTripsQueryKey() });
      },
    },
  });
}

export function useUpdateTrip() {
  const queryClient = useQueryClient();
  return useOrvalUpdateTrip({
    mutation: {
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: getListTripsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetTripQueryKey(variables.tripId) });
      },
    },
  });
}

export function useInviteMember() {
  const queryClient = useQueryClient();
  return useOrvalInviteMember({
    mutation: {
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: getListTripMembersQueryKey(variables.tripId) });
        queryClient.invalidateQueries({ queryKey: getGetTripQueryKey(variables.tripId) });
      },
    },
  });
}

export function useUpdateMemberRsvp() {
  const queryClient = useQueryClient();
  return useOrvalUpdateMemberRsvp({
    mutation: {
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: getListTripMembersQueryKey(variables.tripId) });
        queryClient.invalidateQueries({ queryKey: getGetTripQueryKey(variables.tripId) });
      },
    },
  });
}

export function useUpdateMemberBooking() {
  const queryClient = useQueryClient();
  return useOrvalUpdateMemberBooking({
    mutation: {
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: getListTripMembersQueryKey(variables.tripId) });
        queryClient.invalidateQueries({ queryKey: getGetTripQueryKey(variables.tripId) });
      },
    },
  });
}

export function useSubmitAvailability() {
  const queryClient = useQueryClient();
  return useOrvalSubmitAvailability({
    mutation: {
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: getGetTripAvailabilityQueryKey(variables.tripId) });
      },
    },
  });
}

export function useAddDestination() {
  const queryClient = useQueryClient();
  return useOrvalAddDestination({
    mutation: {
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: getListDestinationsQueryKey(variables.tripId) });
        queryClient.invalidateQueries({ queryKey: getGetTripQueryKey(variables.tripId) });
      },
    },
  });
}

export function useVoteForDestination() {
  const queryClient = useQueryClient();
  return useOrvalVoteForDestination({
    mutation: {
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: getListDestinationsQueryKey(variables.tripId) });
        queryClient.invalidateQueries({ queryKey: getGetTripQueryKey(variables.tripId) });
      },
    },
  });
}

export function useConfirmDestination() {
  const queryClient = useQueryClient();
  return useOrvalConfirmDestination({
    mutation: {
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: getListDestinationsQueryKey(variables.tripId) });
        queryClient.invalidateQueries({ queryKey: getGetTripQueryKey(variables.tripId) });
        queryClient.invalidateQueries({ queryKey: getListTripsQueryKey() });
      },
    },
  });
}
