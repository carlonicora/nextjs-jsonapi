"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useDebounce } from "../../../hooks/useDebounce";
import { UserInterface } from "../data";
import { UserService } from "../data/user.service";

export const useUserSearch = () => {
  const [users, setUsers] = useState<UserInterface[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  /** The query asked for last: the one `users` answers, once it is in. Null when it failed: nothing is answered. */
  const searchQueryRef = useRef<string | null>("");
  /** Goes up at every request and when the results are dropped: an answer to an older one is ignored. */
  const requestRef = useRef(0);
  const inFlightRef = useRef(false);
  const hasUsersRef = useRef(false);

  const loadUsers = useCallback(async (search: string) => {
    if (search === searchQueryRef.current && (inFlightRef.current || hasUsersRef.current)) {
      setIsLoading(inFlightRef.current);
      return;
    }

    const request = ++requestRef.current;
    searchQueryRef.current = search;
    inFlightRef.current = true;
    setIsLoading(true);
    try {
      const fetchedUsers = await UserService.findMany({ search, fetchAll: true });
      if (request !== requestRef.current) return;
      hasUsersRef.current = fetchedUsers.length > 0;
      setUsers(fetchedUsers);
    } catch (error) {
      if (request !== requestRef.current) return;
      console.error("Failed to load users:", error);
      // The names held answer an earlier query: they go, and the same query can be asked again.
      searchQueryRef.current = null;
      hasUsersRef.current = false;
      setUsers([]);
    } finally {
      if (request === requestRef.current) {
        inFlightRef.current = false;
        setIsLoading(false);
      }
    }
  }, []);

  const debouncedLoadUsers = useDebounce(loadUsers, 500);

  useEffect(() => {
    if (searchQuery !== searchQueryRef.current) {
      setIsLoading(true);
      debouncedLoadUsers(searchQuery);
    } else {
      // Typed back to the query already asked for: the request still waiting is for another one.
      debouncedLoadUsers.cancel();
      setIsLoading(inFlightRef.current);
    }
  }, [searchQuery, debouncedLoadUsers]);

  /**
   * Back to no search. The results of a search are dropped, also those still on their way, so the caller
   * finds an empty `users` and loads the full list again. A full list already held, or being loaded, stays.
   */
  const clearSearch = () => {
    debouncedLoadUsers.cancel();
    setSearchQuery("");
    if (searchQueryRef.current !== "") {
      requestRef.current++;
      searchQueryRef.current = "";
      inFlightRef.current = false;
      hasUsersRef.current = false;
      setUsers([]);
    }
    setIsLoading(inFlightRef.current);
  };

  return {
    users,
    searchQuery,
    setSearchQuery,
    isLoading,
    loadUsers,
    clearSearch,
    searchQueryRef,
  };
};
