import { z } from "zod";
import { getMBTAClient } from "@/lib/mbta/client";
import { resolveStopId, STOP_NAMES, getAvailableStopsText } from "@/lib/mbta/stops";

// Zod schema for input validation
export const getDeparturesSchema = z.object({
  stop: z
    .string()
    .describe(
      'Stop name or ID. Examples: "South Station", "south-station", "place-sstat", "Framingham", "Westborough"'
    ),
  direction: z
    .enum(["outbound", "inbound"])
    .default("outbound")
    .describe(
      'Direction of travel. "outbound" = away from Boston (toward Worcester), "inbound" = toward Boston'
    ),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe("Date in YYYY-MM-DD format. Defaults to today."),
  limit: z
    .number()
    .int()
    .min(1)
    .max(20)
    .default(5)
    .describe("Maximum number of departures to return (1-20, default 5)"),
});

export type GetDeparturesInput = z.infer<typeof getDeparturesSchema>;

// Tool metadata
export const getDeparturesTool = {
  name: "get_worcester_departures",
  description: `Get upcoming train departures from any MBTA Worcester Line commuter rail station.

Returns real-time predictions when available, falling back to scheduled times.

**Available stops** (Boston to Worcester):
South Station, Back Bay, Lansdowne, Boston Landing, Newtonville, West Newton, Auburndale, Wellesley Farms, Wellesley Hills, Wellesley Square, Natick Center, West Natick, Framingham, Ashland, Southborough, Westborough, Grafton, Worcester

**Common use cases:**
- "Get next trains from South Station to Worcester" (outbound)
- "Get next trains from Framingham to Boston" (inbound)
- "What trains leave Westborough tomorrow morning?"`,
};

// Tool handler
export async function handleGetDepartures(input: GetDeparturesInput) {
  const { stop, direction = "outbound", date, limit = 5 } = input;

  // Resolve stop ID
  const stopId = resolveStopId(stop);
  if (!stopId) {
    return {
      content: [
        {
          type: "text" as const,
          text: `Error: Unknown stop "${stop}". Available stops: ${getAvailableStopsText()}`,
        },
      ],
      isError: true,
    };
  }

  const stopName = STOP_NAMES[stopId];
  const directionId = direction === "outbound" ? 0 : 1;
  const directionLabel =
    direction === "outbound" ? "toward Worcester" : "toward Boston";

  try {
    const client = getMBTAClient();
    const departures = await client.getDepartures(stopId, directionId, date);

    if (departures.length === 0) {
      return {
        content: [
          {
            type: "text" as const,
            text: `No upcoming departures found from ${stopName} ${directionLabel}.`,
          },
        ],
      };
    }

    const limited = departures.slice(0, limit);

    // Format as readable text
    const lines = [
      `**Worcester Line Departures from ${stopName}** (${directionLabel})`,
      `As of: ${new Date().toLocaleString("en-US", { timeZone: "America/New_York" })}`,
      "",
    ];

    for (const dep of limited) {
      const time = new Date(dep.predictedDeparture || dep.scheduledDeparture);
      const timeStr = time.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: "America/New_York",
      });

      let statusStr = dep.status;
      if (dep.isDelayed && dep.predictedDeparture) {
        const schedTime = new Date(dep.scheduledDeparture).toLocaleTimeString(
          "en-US",
          {
            hour: "numeric",
            minute: "2-digit",
            timeZone: "America/New_York",
          }
        );
        statusStr = `${dep.status} (was ${schedTime})`;
      }

      lines.push(
        `- **${timeStr}** Train #${dep.trainNumber} to ${dep.destination} - ${statusStr}`
      );
    }

    if (departures.length > limit) {
      lines.push("", `(${departures.length - limit} more departures available)`);
    }

    return {
      content: [{ type: "text" as const, text: lines.join("\n") }],
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return {
      content: [
        {
          type: "text" as const,
          text: `Error fetching departures: ${message}`,
        },
      ],
      isError: true,
    };
  }
}
