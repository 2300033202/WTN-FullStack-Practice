export default function EnquiryPathBanner({ newCount = 0, contactedCount = 0, closedCount = 0 }) {
  return (
    <div className="enquiry-banner" role="region" aria-label="Enquiry status path">
      <div className="ep-node">
        <div className="ep-circle ep-new">
          <strong>{newCount}</strong>
          <span>New</span>
        </div>
      </div>
      <div className="ep-connector ep-dotted-turmeric" aria-hidden="true" />
      <div className="ep-node">
        <div className="ep-circle ep-contacted">
          <strong>{contactedCount}</strong>
          <span>Contacted</span>
        </div>
      </div>
      <div className="ep-connector ep-dotted-white" aria-hidden="true" />
      <div className="ep-node">
        <div className="ep-circle ep-closed">
          <strong>{closedCount}</strong>
          <span>Closed</span>
        </div>
      </div>
    </div>
  );
}
