import { RequestPickupWizard } from "@/components/customer/request-pickup-wizard";

export const metadata = {
  title: "Request Waste Pickup",
  description:
    "Create a new waste collection request: choose categories, estimate quantities, pick an active service area and review your estimated fee.",
};

export default function RequestPickupPage() {
  return <RequestPickupWizard />;
}
