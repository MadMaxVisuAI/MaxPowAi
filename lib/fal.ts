import { fal } from '@fal-ai/client'

fal.config({ credentials: process.env.FAL_KEY })

export const VIDEO_MODELS = {
  KLING_STANDARD:           'fal-ai/kling-video/v2.1/standard/text-to-video',
  KLING_PRO:                'fal-ai/kling-video/v2.1/pro/text-to-video',
  KLING_IMAGE_TO_VIDEO:     'fal-ai/kling-video/v2.1/standard/image-to-video',
  KLING_PRO_IMAGE_TO_VIDEO: 'fal-ai/kling-video/v2.1/pro/image-to-video',
} as const

export type VideoModel = (typeof VIDEO_MODELS)[keyof typeof VIDEO_MODELS]
export type AspectRatio = '16:9' | '9:16' | '1:1'
export type VideoDuration = 5 | 10

export interface CreateVideoTaskParams {
  prompt:       string
  model:        VideoModel
  duration_sec: VideoDuration
  aspect_ratio: AspectRatio
}

export interface CreateImageVideoTaskParams {
  image_url:    string
  duration_sec: VideoDuration
  aspect_ratio: AspectRatio
}

export type FalStatus = 'IN_QUEUE' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED'

export interface VideoTaskStatus {
  status:     FalStatus
  video_url?: string
}

export async function createVideoTask(
  params: CreateVideoTaskParams
): Promise<{ request_id: string }> {
  const { request_id } = await fal.queue.submit(params.model, {
    input: {
      prompt:       params.prompt,
      duration:     String(params.duration_sec) as '5' | '10',
      aspect_ratio: params.aspect_ratio,
    },
  })
  return { request_id }
}

export async function createImageVideoTask(
  params: CreateImageVideoTaskParams
): Promise<{ request_id: string }> {
  const { request_id } = await fal.queue.submit(VIDEO_MODELS.KLING_IMAGE_TO_VIDEO, {
    // fal SDK maps this model to a v2 type that doesn't match the v1.6 API shape
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    input: {
      image_url:    params.image_url,
      duration:     String(params.duration_sec) as '5' | '10',
      aspect_ratio: params.aspect_ratio,
    } as any,
  })
  return { request_id }
}

export async function getVideoTaskStatus(
  requestId: string,
  model: VideoModel
): Promise<VideoTaskStatus> {
  const statusResponse = await fal.queue.status(model, {
    requestId,
    logs: false,
  })

  const status = statusResponse.status as FalStatus

  if (status === 'COMPLETED') {
    const result = await fal.queue.result(model, { requestId })
    const data = result.data as { video?: { url: string } }
    return { status: 'COMPLETED', video_url: data.video?.url }
  }

  return { status }
}
