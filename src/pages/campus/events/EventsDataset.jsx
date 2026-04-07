import React from 'react';
import { Dataset } from '../../../components/dataset';

/**
 * EventsDataset - Events page using the generic Dataset component
 * Config has createPath/editPath/detailPath — no modals needed
 */
export default function EventsDataset() {
  return <Dataset configId="events" />;
}
