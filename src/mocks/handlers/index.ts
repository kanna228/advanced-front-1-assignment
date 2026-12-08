import { authHandlers } from './auth'
import { demoHandlers } from './demo'
import { notificationHandlers } from './notifications'
import { retrievalHandlers } from './retrieval'
import { runHandlers } from './runs'
import { sourceHandlers } from './sources'

export const handlers = [...authHandlers, ...sourceHandlers, ...retrievalHandlers, ...runHandlers, ...notificationHandlers, ...demoHandlers]
