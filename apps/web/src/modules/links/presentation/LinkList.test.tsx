import { useSuspenseQuery } from "@tanstack/react-query";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { err, ok, type Result } from "@/shared/kernel/result";
import type { LinkError } from "../domain/errors";
import type { Link } from "../domain/link";
import { LinkList } from "./LinkList";
import { useLinks } from "./links-context";
import { linkKeys, linksQueryOptions } from "./queries";
import { makeLink, renderWithLinks } from "./test-utils";

const one = makeLink("1", { shortCode: "aaa111" });
const two = makeLink("2", { shortCode: "bbb222" });

/** Like the screens: the list comes from the cache, so the optimistic removal empties it. */
function FromCache() {
  const { data } = useSuspenseQuery(linksQueryOptions(useLinks()));
  return <LinkList links={data} label="Links" empty={<p>Nothing left</p>} />;
}

describe("LinkList deactivation", () => {
  it("asks first, says it's permanent, and Cancel changes nothing", async () => {
    const user = userEvent.setup();
    const { useCases } = renderWithLinks(<LinkList links={[one, two]} label="Links" />, {
      links: [one, two],
    });

    await user.click(await screen.findByRole("button", { name: "Deactivate aaa111" }));
    const dialog = screen.getByRole("alertdialog", { name: "Deactivate aaa111?" });
    expect(dialog).toHaveTextContent("This can't be undone");
    // Focus starts on the safe choice.
    expect(within(dialog).getByRole("button", { name: "Cancel" })).toHaveFocus();

    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(useCases.deactivateLink).not.toHaveBeenCalled();
    // Focus returns to the opener (Radix wouldn't, without a Trigger: see ConfirmDialog).
    await waitFor(() => expect(screen.getByRole("button", { name: "Deactivate aaa111" })).toHaveFocus());
  });

  it("removes the link from the cache optimistically and announces it", async () => {
    const user = userEvent.setup();
    let finish: () => void = () => {};
    const { queryClient } = renderWithLinks(<LinkList links={[one, two]} label="Links" />, {
      links: [one, two],
      useCases: {
        deactivateLink: vi.fn(
          () =>
            new Promise<Result<void, LinkError>>((resolve) => {
              finish = () => resolve(ok(undefined));
            }),
        ),
      },
    });

    await user.click(await screen.findByRole("button", { name: "Deactivate aaa111" }));
    await user.click(screen.getByRole("button", { name: "Deactivate link" }));

    // Gone from the list before the server answers.
    await waitFor(() => expect(queryClient.getQueryData<Link[]>(linkKeys.all)).toEqual([two]));
    expect(screen.getByRole("button", { name: "Deactivating…" })).toBeDisabled();

    finish();
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(screen.getByText("Deactivated aaa111.")).toBeInTheDocument();
    // The opener is collapsing away, so focus goes to the list's container, not <body>.
    await waitFor(() => expect(screen.getByRole("list", { name: "Links" }).parentElement).toHaveFocus());
  });

  it("puts the link back and explains when deactivation fails", async () => {
    const user = userEvent.setup();
    const { queryClient } = renderWithLinks(<LinkList links={[one, two]} label="Links" />, {
      links: [one, two],
      useCases: {
        deactivateLink: vi.fn(async () => err({ kind: "unavailable" as const, code: "service_unavailable" })),
      },
    });

    await user.click(await screen.findByRole("button", { name: "Deactivate aaa111" }));
    await user.click(screen.getByRole("button", { name: "Deactivate link" }));

    const dialog = screen.getByRole("alertdialog");
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("We couldn't reach HashRoute.");
    expect(within(dialog).getByText("Code: service_unavailable")).toBeInTheDocument();
    expect(queryClient.getQueryData<Link[]>(linkKeys.all)).toEqual([one, two]);
  });

  it("keeps announcing and holding focus when the last link goes", async () => {
    const user = userEvent.setup();
    // Like the server: once deactivated, the link is no longer listed.
    let server = [one];
    renderWithLinks(<FromCache />, {
      links: [one],
      useCases: {
        listLinks: vi.fn(async () => ok(server)),
        deactivateLink: vi.fn(async (id: string) => {
          server = server.filter((link) => link.id !== id);
          return ok(undefined);
        }),
      },
    });

    await user.click(await screen.findByRole("button", { name: "Deactivate aaa111" }));
    await user.click(screen.getByRole("button", { name: "Deactivate link" }));

    expect(await screen.findByText("Nothing left")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(screen.getByText("Deactivated aaa111.")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("Nothing left").parentElement).toHaveFocus());
  });
});
