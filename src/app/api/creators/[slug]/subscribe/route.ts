// POST /api/creators/:slug/subscribe - Subscribe to creator
import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, ApiErrors } from '@/lib/api-response'

export async function POST(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params
    const userId = request.headers.get('x-user-id')

    if (!userId) {
      return ApiErrors.unauthorized()
    }

    // Find creator
    const creator = await prisma.creatorProfile.findUnique({
      where: { slug },
    })

    if (!creator) {
      return ApiErrors.notFound('Creator')
    }

    // Check if subscription price is set
    if (!creator.subscriptionPrice) {
      return ApiErrors.badRequest('This creator does not offer subscriptions')
    }

    // Check if already subscribed
    const existingSubscription = await prisma.subscription.findUnique({
      where: {
        fanId_creatorId: {
          fanId: userId,
          creatorId: creator.id,
        },
      },
    })

    if (existingSubscription && existingSubscription.status === 'ACTIVE') {
      return ApiErrors.conflict('Already subscribed to this creator')
    }

    // Parse request body for payment method
    const body = await request.json()
    const { paymentMethodId } = body

    if (!paymentMethodId) {
      return ApiErrors.badRequest('Payment method is required')
    }

    // TODO: Create Stripe subscription (MVP: Mock it)
    // const stripeSubscription = await stripe.subscriptions.create({...})

    // For MVP, create subscription directly
    const currentPeriodStart = new Date()
    const currentPeriodEnd = new Date()
    currentPeriodEnd.setMonth(currentPeriodEnd.getMonth() + 1) // 1 month from now

    const subscription = await prisma.$transaction(async (tx) => {
      // Create subscription
      const sub = await tx.subscription.create({
        data: {
          fanId: userId,
          creatorId: creator.id,
          status: 'ACTIVE',
          priceInCents: creator.subscriptionPrice,
          currentPeriodStart,
          currentPeriodEnd,
          stripeSubscriptionId: `sub_mock_${Date.now()}`, // Mock Stripe ID
        },
      })

      // Update creator's subscriber count
      await tx.creatorProfile.update({
        where: { id: creator.id },
        data: {
          subscriberCount: { increment: 1 },
        },
      })

      // Create transaction record
      await tx.transaction.create({
        data: {
          userId,
          type: 'SUBSCRIPTION',
          status: 'COMPLETED',
          amountInCents: creator.subscriptionPrice,
          subscriptionId: sub.id,
          stripePaymentIntentId: `pi_mock_${Date.now()}`,
        },
      })

      return sub
    })

    return successResponse(
      {
        subscription: {
          id: subscription.id,
          creatorId: subscription.creatorId,
          fanId: subscription.fanId,
          status: subscription.status,
          priceInCents: subscription.priceInCents,
          currentPeriodStart: subscription.currentPeriodStart.toISOString(),
          currentPeriodEnd: subscription.currentPeriodEnd.toISOString(),
          createdAt: subscription.createdAt.toISOString(),
        },
      },
      201
    )
  } catch (error) {
    console.error('Subscribe error:', error)
    return ApiErrors.internal('Failed to create subscription')
  }
}
