import { useOrderChatPage } from "../hooks/useOrderChatPage.js";
import { HeadphonesIcon, VideoIcon } from "lucide-react";
import { PageError } from "../components/PageError";
import { OrderChatPanelSkeleton } from "../components/LoadingSkeletons.jsx";
import {
    Chat, Channel, ChannelHeader, MessageList, MessageInput, Thread, Window} from "stream-chat-react";
import "stream-chat-react/dist/css/v2/index.css";
import { useTheme } from "../hooks/useTheme.js";

function OrderChatPage() {

    const { paid, client, error, channel, canInvite, inviteMutation } = useOrderChatPage();
    const { resolvedTheme } = useTheme();

    if (!paid) {
        return <p className="rounded-box border border-dashed border-base-300 p-6 text-center text-base-content/60">Complete payment to open support chat.</p>;
    }
    if (error) {
        return <PageError message={error} />;
    }
    if (!client || !channel) {
        return <OrderChatPanelSkeleton />;
    }

    return (
        <div className="space-y-4 text-left">
            <div className="card border border-base-300 bg-base-100">
                <div className="card-body flex-row flex-wrap items-start gap-4">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-box bg-primary/15 text-primary">
                        <HeadphonesIcon className="size-6" aria-hidden />
                    </div>

                    <div className="flex-1">
                        <h3 className="text-base font-semibold text-base-content">Message support</h3>
                        <p className="mt-0.5 text-sm text-base-content/65">
                            Ask about this order, shipping, or returns. Support can send a video call link here
                            when needed; both sides use the same Join button.
                        </p>

                        {canInvite ? (
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    className="btn btn-secondary btn-sm gap-2"
                                    disabled={inviteMutation.isPending}
                                    onClick={() => inviteMutation.mutate()}
                                >
                                    {inviteMutation.isPending ? (
                                        <span className="loading loading-spinner loading-xs" />
                                    ) : (
                                        <VideoIcon className="size-4" aria-hidden />
                                    )}
                                    Send video call invite
                                </button>

                                {inviteMutation.isError ? (
                                    <span className="text-sm text-error">Could not send invite.</span>
                                ) : null}

                                {inviteMutation.isSuccess ? (
                                    <span className="text-sm text-success">Invite sent.</span>
                                ) : null}
                            </div>
                        ) : null}
                    </div>
                </div>
            </div>

            <div className="stream-panel h-140 overflow-hidden rounded-box border border-base-300 bg-base-100 [&_.str-chat\_\_main-panel]:min-h-0">
                <Chat client={client} theme={`messaging str-chat__theme-${resolvedTheme === "dark" ? "dark" : "light"}`}>
                    <Channel channel={channel}>
                        <Window>
                            <ChannelHeader />
                            <MessageList />
                            <MessageInput focus />
                        </Window>
                        <Thread />
                    </Channel>
                </Chat>
            </div>
        </div>
    );
}


export default OrderChatPage

