import { useCallback, useMemo, useState } from 'react';
import { findCampusRoute } from '../data/campusRoutes';
import { ComputedRoute } from '../types/campus';

export function useNavigation() {
  const [fromId, setFromId] = useState<string>('main-entrance');
  const [toId, setToId] = useState<string>('global-university');
  const [activeRoute, setActiveRoute] = useState<ComputedRoute | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);

  const computeRoute = useCallback(
    (startId?: string, endId?: string) => {
      const source = startId ?? fromId;
      const dest = endId ?? toId;

      if (startId) setFromId(startId);
      if (endId) setToId(endId);

      if (source === dest) {
        setRouteError('Please choose two different locations.');
        setActiveRoute(null);
        return null;
      }

      const route = findCampusRoute(source, dest);
      if (!route) {
        setRouteError('No walkway route found between these points.');
        setActiveRoute(null);
        return null;
      }

      setRouteError(null);
      setActiveRoute(route);
      return route;
    },
    [fromId, toId]
  );

  const swapEndpoints = useCallback(() => {
    setFromId((prevFrom) => {
      const nextFrom = toId;
      setToId(prevFrom);
      if (activeRoute) {
        const swapped = findCampusRoute(nextFrom, prevFrom);
        setActiveRoute(swapped);
      }
      return nextFrom;
    });
  }, [toId, activeRoute]);

  const clearRoute = useCallback(() => {
    setActiveRoute(null);
    setRouteError(null);
  }, []);

  return useMemo(
    () => ({
      fromId,
      setFromId,
      toId,
      setToId,
      activeRoute,
      routeError,
      computeRoute,
      swapEndpoints,
      clearRoute,
    }),
    [fromId, toId, activeRoute, routeError, computeRoute, swapEndpoints, clearRoute]
  );
}
