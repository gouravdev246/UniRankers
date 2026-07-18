"use client";

import { useEffect, useState, useRef, Suspense, useMemo, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import { 
  Chat, 
  ChannelList, 
  Channel, 
  ChannelListItem,
  Window, 
  ChannelHeader, 
  MessageList, 
  MessageComposer, 
  Thread, 
  useCreateChatClient,
  useChatContext
} from "stream-chat-react";
import "stream-chat-react/css/index.css";

import s from "./Chat.module.css";

// Material UI Icons
import AddCommentIcon from "@mui/icons-material/AddComment";
import SearchIcon from "@mui/icons-material/Search";
import ForumIcon from "@mui/icons-material/Forum";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

// ChatInner component rendered inside the Chat provider context
function ChatInner({ currentUser }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { client, channel: activeChannel, setActiveChannel } = useChatContext();
  const sidebarRef = useRef(null);
  const chatAreaRef = useRef(null);
  const channelByCidRef = useRef(new Map());
  const channelsRef = useRef([]);

  // Ref to track handled redirections to prevent race conditions/double triggers
  const handledRedirection = useRef(null);

  // Modal states for creating DMs
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  // Mobile layout state: "list" (show channels) vs "chat" (show active channel window)
  const [mobileView, setMobileView] = useState("list");
  const chatDebug = searchParams.get("chat_debug") === "1";

  const logChatDebug = useCallback((event, details = {}) => {
    if (!chatDebug) return;
    console.info("[chat-debug]", event, {
      activeChannelCid: activeChannel?.cid,
      mobileView,
      viewport: typeof window !== "undefined" ? {
        width: window.innerWidth,
        height: window.innerHeight,
      } : undefined,
      ...details,
    });
  }, [activeChannel?.cid, chatDebug, mobileView]);

  const getElementSnapshot = useCallback((element) => {
    if (!element || typeof window === "undefined") return null;

    const rect = element.getBoundingClientRect();
    const styles = window.getComputedStyle(element);

    return {
      display: styles.display,
      height: Math.round(rect.height),
      left: Math.round(rect.left),
      overflow: styles.overflow,
      position: styles.position,
      visibility: styles.visibility,
      width: Math.round(rect.width),
    };
  }, []);

  // Handle URL query redirection for direct messaging (e.g. ?user_id=...&name=...)
  useEffect(() => {
    if (!client || !currentUser) return;

    const targetUserId = searchParams.get("user_id");
    if (!targetUserId || handledRedirection.current === targetUserId) return;

    // Mark as handled immediately to block parallel effects
    handledRedirection.current = targetUserId;

    const startDM = async () => {
      try {
        // Ensure the target user exists in Stream Chat before creating the channel
        await axios.post(`/api/v1/chat/ensure-user/${targetUserId}`, {}, { withCredentials: true });

        const channel = client.channel("messaging", {
          members: [client.userID, targetUserId],
        });
        await channel.watch();
        setActiveChannel(channel);
        setMobileView("chat");
        logChatDebug("query-dm-selected", { channelCid: channel.cid, targetUserId });
        
        // Clear query params to prevent re-triggering
        router.replace(chatDebug ? "/chat?chat_debug=1" : "/chat");
      } catch (err) {
        console.error("Error creating DM from query params:", err);
      }
    };
    startDM();
  }, [client, currentUser, searchParams, router, setActiveChannel]);

  // Query users for direct message search
  useEffect(() => {
    if (!client || !searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      try {
        setSearching(true);
        // Find users other than the current user matching the search query
        const response = await client.queryUsers(
          {
            id: { $ne: client.userID },
            name: { $autocomplete: searchQuery },
          },
          { name: 1 },
          { limit: 10 }
        );
        setSearchResults(response.users || []);
      } catch (err) {
        console.error("Error searching users:", err);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [client, searchQuery]);

  // Start DM channel with selected user
  const handleStartChat = async (targetUser) => {
    try {
      // Ensure the target user exists in Stream Chat before creating the channel
      await axios.post(`/api/v1/chat/ensure-user/${targetUser.id}`, {}, { withCredentials: true });

      const channel = client.channel("messaging", {
        members: [client.userID, targetUser.id],
      });
      await channel.watch();
      setActiveChannel(channel);
      setIsSearchOpen(false);
      setSearchQuery("");
      setSearchResults([]);
      setMobileView("chat");
      logChatDebug("new-dm-selected", { channelCid: channel.cid, targetUserId: targetUser.id });
    } catch (err) {
      console.error("Failed to start chat with user:", err);
      alert("Failed to initiate chat. Please try again.");
    }
  };

  const channelFilters = useMemo(() => {
    const id = currentUser.id || currentUser._id;
    return {
      type: 'messaging',
      members: { $in: [id] },
    };
  }, [currentUser, client?.userID]);

  const channelSort = useMemo(() => ({ last_message_at: -1 }), []);

  const handleChannelPreviewSelect = useCallback((channel, event) => {
    logChatDebug("channel-preview-select", {
      channelCid: channel.cid,
      eventType: event?.type,
      currentTargetClass: event?.currentTarget?.className,
      targetTag: event?.target?.tagName,
      targetClass: event?.target?.className,
    });
    setActiveChannel(channel);
    setMobileView("chat");
  }, [logChatDebug, setActiveChannel]);

  const handleMobileBack = useCallback((event) => {
    event.preventDefault();
    event.stopPropagation();
    logChatDebug("mobile-back");
    setMobileView("list");
  }, [logChatDebug]);

  const handleSidebarPointerCapture = useCallback((event) => {
    const channelButton = event.target?.closest?.("[data-testid='channel-list-item-button']");
    const channelContainer = event.target?.closest?.(".str-chat__channel-list-item-container");
    const channelWrapper = event.target?.closest?.("[data-channel-cid]");
    const channelRows = sidebarRef.current
      ? Array.from(sidebarRef.current.querySelectorAll("[data-channel-cid]"))
      : [];
    const rowAtPointer = channelRows.find((row) => {
      const rect = row.getBoundingClientRect();

      return (
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom
      );
    });
    const channelCid = channelWrapper?.dataset?.channelCid || rowAtPointer?.dataset?.channelCid;

    logChatDebug("sidebar-pointer-capture", {
      eventType: event.type,
      pointerType: event.pointerType,
      clientX: Math.round(event.clientX),
      clientY: Math.round(event.clientY),
      targetTag: event.target?.tagName,
      targetClass: event.target?.className,
      channelButtonFound: Boolean(channelButton),
      channelButtonClass: channelButton?.className,
      channelContainerFound: Boolean(channelContainer),
      channelCid,
      rowAtPointerFound: Boolean(rowAtPointer),
      rowCount: channelRows.length,
      rowRects: channelRows.slice(0, 5).map((row) => {
        const rect = row.getBoundingClientRect();

        return {
          channelCid: row.dataset.channelCid,
          height: Math.round(rect.height),
          left: Math.round(rect.left),
          top: Math.round(rect.top),
          width: Math.round(rect.width),
        };
      }),
    });

    if (channelCid && event.type === "pointerup") {
      const channel =
        channelByCidRef.current.get(channelCid) ||
        channelsRef.current.find((item) => item.cid === channelCid);

      if (channel) {
        logChatDebug("sidebar-pointer-fallback-select", { channelCid });
        handleChannelPreviewSelect(channel, event);
      } else {
        logChatDebug("sidebar-pointer-fallback-missing-channel", {
          channelCid,
          storedChannelCids: channelsRef.current.map((item) => item.cid),
        });
      }
    }
  }, [handleChannelPreviewSelect, logChatDebug]);

  useEffect(() => {
    logChatDebug("layout-state", {
      chatArea: getElementSnapshot(chatAreaRef.current),
      sidebar: getElementSnapshot(sidebarRef.current),
    });
  }, [activeChannel, getElementSnapshot, logChatDebug, mobileView]);

  const renderChannels = useCallback((channels) => {
    channelsRef.current = channels;
    channelByCidRef.current = new Map(channels.map((channel) => [channel.cid, channel]));

    return channels.map((channel) => (
      <div key={channel.cid} data-channel-cid={channel.cid}>
        <ChannelListItem
          channel={channel}
          onSelect={(event) => handleChannelPreviewSelect(channel, event)}
        />
      </div>
    ));
  }, [handleChannelPreviewSelect]);

  return (
    <div className={s.chatLayout}>
      
      {/* Sidebar Area */}
      <div
        ref={sidebarRef}
        className={`${s.sidebar} ${mobileView === "chat" ? s.hiddenMobile : ""}`}
        onPointerUpCapture={handleSidebarPointerCapture}
      >
        <div className={s.sidebarHeader}>
          <div className={s.headerTitleGroup}>
            <ForumIcon className={s.headerIcon} />
            <h1 className={s.sidebarTitle}>Messages</h1>
          </div>
          <button 
            className={s.newChatBtn} 
            onClick={() => setIsSearchOpen(true)}
            title="New Direct Message"
          >
            <AddCommentIcon fontSize="small" />
            <span>New DM</span>
          </button>
        </div>

        <div className={s.channelListWrapper}>
          <ChannelList
            filters={channelFilters}
            sort={channelSort}
            renderChannels={renderChannels}
            setActiveChannelOnMount={false}
          />
        </div>
      </div>

      {/* Active Chat Area */}
      <div ref={chatAreaRef} className={`${s.chatArea} ${mobileView === "list" ? s.hiddenMobile : ""}`}>
        {chatDebug && (
          <div className={s.debugBadge}>
            view: {mobileView} | channel: {activeChannel?.cid || "none"}
          </div>
        )}
        {activeChannel ? (
          <Channel channel={activeChannel}>
            <Window>
              <div className={s.mobileChatHeader}>
                <button 
                  type="button"
                  className={s.backBtn}
                  onClick={handleMobileBack}
                  onPointerUp={handleMobileBack}
                  aria-label="Back to conversations"
                >
                  <ArrowBackIcon />
                </button>
              </div>
              <ChannelHeader />
              <MessageList />
              <MessageComposer />
            </Window>
            <Thread />
          </Channel>
        ) : (
          <div className={s.emptyState}>
            <ForumIcon style={{ fontSize: 64, color: "#cbd5e1", marginBottom: 12 }} />
            <h3>No Chat Selected</h3>
            <p>Select a message chain from the list or start a new direct message conversation.</p>
            <button className={s.emptyStateBtn} onClick={() => setIsSearchOpen(true)}>
              Start Messaging
            </button>
          </div>
        )}
      </div>

      {/* User Search Dialog for Direct Messaging */}
      {isSearchOpen && (
        <div className={s.modalOverlay} onClick={() => setIsSearchOpen(false)}>
          <div className={s.modalCard} onClick={(e) => e.stopPropagation()}>
            <div className={s.modalHeader}>
              <h3>New Message</h3>
              <button className={s.closeBtn} onClick={() => setIsSearchOpen(false)}>
                <CloseIcon />
              </button>
            </div>

            <div className={s.searchBar}>
              <SearchIcon className={s.searchBarIcon} />
              <input
                type="text"
                placeholder="Search campus rankers by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
            </div>

            <div className={s.resultsList}>
              {searching ? (
                <div className={s.searchingState}>
                  <div className={s.smallSpinner} />
                  <span>Searching...</span>
                </div>
              ) : searchResults.length === 0 ? (
                <div className={s.noResults}>
                  {searchQuery.trim() ? "No users found" : "Type a name to search..."}
                </div>
              ) : (
                searchResults.map((user) => (
                  <div 
                    key={user.id} 
                    className={s.userRow}
                    onClick={() => handleStartChat(user)}
                  >
                    {user.image ? (
                      <img src={user.image} alt={user.name} className={s.userAvatar} />
                    ) : (
                      <div className={s.userAvatarFallback}>
                        {user.name ? user.name.charAt(0).toUpperCase() : "?"}
                      </div>
                    )}
                    <div className={s.userMeta}>
                      <div className={s.userName}>{user.name}</div>
                      <div className={s.userStatus}>{user.online ? "Online" : "Offline"}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

function ChatContent({ currentUser }) {
  // Memoize tokenProvider to prevent recreation on every render
  const tokenProvider = useCallback(async () => {
    const res = await axios.get("/api/v1/chat/token", { withCredentials: true });
    return res.data.token;
  }, []);

  // Memoize userData to prevent recreation on every render
  const userData = useMemo(() => ({
    id: currentUser.id || currentUser._id,
    name: currentUser.name,
    image: (currentUser.profileimage && !currentUser.profileimage.startsWith('data:')) ? currentUser.profileimage : "",
  }), [currentUser]);

  // Stream client instantiation
  const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY || "6kpgh3t5zxu7";
  const chatClient = useCreateChatClient({
    apiKey,
    tokenOrProvider: tokenProvider,
    userData: userData,
  });

  if (!chatClient) {
    return (
      <div className={s.loadingContainer}>
        <div className={s.spinner} />
        <span>Loading Chat...</span>
      </div>
    );
  }

  return (
    <div className={s.chatPageContainer}>
      <Chat client={chatClient} theme="str-chat__theme-light">
        <ChatInner currentUser={currentUser} />
      </Chat>
    </div>
  );
}

export default function ChatPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          setCurrentUser(JSON.parse(storedUser));
        } catch (e) {
          console.error("Error loading user in ChatPage:", e);
        }
      } else {
        router.push("/login");
      }
      setLoading(false);
    }
  }, [router]);

  if (loading || !currentUser) {
    return (
      <div className={s.loadingContainer}>
        <div className={s.spinner} />
        <span>Loading Chat...</span>
      </div>
    );
  }

  return (
    <Suspense fallback={
      <div className={s.loadingContainer}>
        <div className={s.spinner} />
        <span>Loading Chat...</span>
      </div>
    }>
      <ChatContent currentUser={currentUser} />
    </Suspense>
  );
}
