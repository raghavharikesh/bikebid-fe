import ActionCable from 'actioncable';

const actionCableUrl = import.meta.env.VITE_CABLE_URL || 'ws://localhost:3000/cable';

const consumer = ActionCable.createConsumer(actionCableUrl);

export default consumer;