# ==========================================
# Recommendation Engine
# Intelligent Financial Planning System
# ==========================================


class RecommendationEngine:

    # ==========================================
    # GENERATE ALL RECOMMENDATIONS
    # ==========================================

    def generate_recommendations(self, monthly_income,
                                   total_expenses,
                                   savings_rate,
                                   category_expenses,
                                   health_score,
                                   anomaly_detected=False):
        """
        Generate personalized financial recommendations
        based on user's financial data.
        """
        recommendations = []

        # --- Savings recommendations ---
        recommendations.extend(
            self._savings_recommendations(
                monthly_income, savings_rate))

        # --- Budget recommendations ---
        recommendations.extend(
            self._budget_recommendations(
                monthly_income, total_expenses))

        # --- Category recommendations ---
        recommendations.extend(
            self._category_recommendations(
                monthly_income, category_expenses))

        # --- Anomaly recommendations ---
        if anomaly_detected:
            recommendations.extend(
                self._anomaly_recommendations())

        # --- Health score recommendations ---
        recommendations.extend(
            self._health_recommendations(health_score))

        # Remove duplicates and limit to top 5
        seen = set()
        unique_recommendations = []
        for rec in recommendations:
            if rec['message'] not in seen:
                seen.add(rec['message'])
                unique_recommendations.append(rec)

        return unique_recommendations[:5]

    # ==========================================
    # SAVINGS RECOMMENDATIONS
    # ==========================================

    def _savings_recommendations(self, monthly_income,
                                   savings_rate):
        recommendations = []

        if savings_rate < 0:
            recommendations.append({
                'priority': 'CRITICAL',
                'category': 'Savings',
                'message': (
                    'You are spending more than you earn! '
                    'Immediately reduce expenses to avoid '
                    'financial crisis.'),
                'action': (
                    'Cut non-essential spending by at least '
                    f'₹{abs(monthly_income * 0.1):,.0f} '
                    'this month.')
            })

        elif savings_rate < 10:
            recommendations.append({
                'priority': 'HIGH',
                'category': 'Savings',
                'message': (
                    'Your savings rate is critically low '
                    f'at {savings_rate:.1f}%. '
                    'Target at least 20%.'),
                'action': (
                    'Set up automatic savings transfer of '
                    f'₹{monthly_income * 0.10:,.0f} '
                    'on salary day.')
            })

        elif savings_rate < 20:
            recommendations.append({
                'priority': 'MEDIUM',
                'category': 'Savings',
                'message': (
                    f'Savings rate is {savings_rate:.1f}%. '
                    'Good progress — aim for 20%.'),
                'action': (
                    'Try to save an additional '
                    f'₹{monthly_income * 0.05:,.0f} '
                    'per month.')
            })

        else:
            recommendations.append({
                'priority': 'LOW',
                'category': 'Savings',
                'message': (
                    f'Excellent savings rate of '
                    f'{savings_rate:.1f}%! '
                    'Keep up the great work.'),
                'action': (
                    'Consider investing surplus savings '
                    'in mutual funds or SIP.')
            })

        return recommendations

    # ==========================================
    # BUDGET RECOMMENDATIONS (50/30/20 RULE)
    # ==========================================

    def _budget_recommendations(self, monthly_income,
                                  total_expenses):
        recommendations = []

        needs_limit = monthly_income * 0.50
        wants_limit = monthly_income * 0.30
        savings_limit = monthly_income * 0.20

        expense_ratio = (
            total_expenses / monthly_income
            if monthly_income > 0 else 0)

        if expense_ratio > 1.0:
            recommendations.append({
                'priority': 'CRITICAL',
                'category': 'Budget',
                'message': (
                    'Total expenses exceed your income! '
                    'You are in a deficit budget.'),
                'action': (
                    f'Reduce total spending by '
                    f'₹{total_expenses - monthly_income:,.0f} '
                    'immediately.')
            })

        elif expense_ratio > 0.80:
            recommendations.append({
                'priority': 'HIGH',
                'category': 'Budget',
                'message': (
                    'Expenses are above 80% of income. '
                    'The 50/30/20 rule suggests max 80%.'),
                'action': (
                    f'Target needs ≤ ₹{needs_limit:,.0f}, '
                    f'wants ≤ ₹{wants_limit:,.0f}, '
                    f'savings ≥ ₹{savings_limit:,.0f}.')
            })

        else:
            recommendations.append({
                'priority': 'LOW',
                'category': 'Budget',
                'message': (
                    'Budget is well managed. '
                    'Following the 50/30/20 rule effectively.'),
                'action': (
                    'Maintain current spending habits '
                    'and review budget monthly.')
            })

        return recommendations

    # ==========================================
    # CATEGORY RECOMMENDATIONS
    # ==========================================

    def _category_recommendations(self, monthly_income,
                                    category_expenses):
        recommendations = []

        # Define ideal percentage limits
        ideal_limits = {
            'food': 0.15,
            'rent': 0.30,
            'transport': 0.10,
            'entertainment': 0.05,
            'shopping': 0.10,
            'utilities': 0.05,
            'healthcare': 0.05,
            'education': 0.05
        }

        tips = {
            'food': (
                'Try meal prepping and cooking at home '
                'to reduce food costs.'),
            'rent': (
                'Consider a roommate or relocating '
                'to reduce rent burden.'),
            'transport': (
                'Use public transport or carpooling '
                'to cut travel costs.'),
            'entertainment': (
                'Look for free events and use '
                'streaming services instead of outings.'),
            'shopping': (
                'Apply the 24-hour rule — wait before '
                'making non-essential purchases.'),
            'utilities': (
                'Save on electricity by switching off '
                'appliances when not in use.'),
            'healthcare': (
                'Consider a health insurance plan '
                'to reduce medical costs.'),
            'education': (
                'Explore free online courses on '
                'Coursera, edX, or YouTube.')
        }

        for category, amount in category_expenses.items():
            category_lower = category.lower()
            if category_lower in ideal_limits:
                limit = ideal_limits[category_lower]
                limit_amount = monthly_income * limit
                percentage = (
                    amount / monthly_income * 100
                    if monthly_income > 0 else 0)

                if amount > limit_amount:
                    recommendations.append({
                        'priority': 'MEDIUM',
                        'category': category.capitalize(),
                        'message': (
                            f'{category.capitalize()} spending '
                            f'is {percentage:.1f}% of income '
                            f'(limit: {limit * 100:.0f}%).'),
                        'action': tips.get(
                            category_lower,
                            f'Reduce {category} expenses.')
                    })

        return recommendations

    # ==========================================
    # ANOMALY RECOMMENDATIONS
    # ==========================================

    def _anomaly_recommendations(self):
        return [{
            'priority': 'HIGH',
            'category': 'Anomaly',
            'message': (
                'Unusual spending pattern detected '
                'in your recent transactions.'),
            'action': (
                'Review your recent transactions for '
                'unauthorized charges or impulse purchases.')
        }]

    # ==========================================
    # HEALTH SCORE RECOMMENDATIONS
    # ==========================================

    def _health_recommendations(self, health_score):
        recommendations = []

        if health_score == 'poor':
            recommendations.append({
                'priority': 'CRITICAL',
                'category': 'Financial Health',
                'message': (
                    'Financial health is POOR. '
                    'Immediate action required.'),
                'action': (
                    'Create a strict budget, eliminate '
                    'non-essential expenses, and build '
                    'an emergency fund.')
            })

        elif health_score == 'average':
            recommendations.append({
                'priority': 'MEDIUM',
                'category': 'Financial Health',
                'message': (
                    'Financial health is AVERAGE. '
                    'Room for improvement.'),
                'action': (
                    'Focus on increasing savings rate '
                    'and reducing discretionary spending.')
            })

        elif health_score == 'good':
            recommendations.append({
                'priority': 'LOW',
                'category': 'Financial Health',
                'message': (
                    'Financial health is GOOD. '
                    'Keep building your wealth.'),
                'action': (
                    'Start investing in mutual funds, '
                    'PPF, or stocks for long-term growth.')
            })

        elif health_score == 'excellent':
            recommendations.append({
                'priority': 'LOW',
                'category': 'Financial Health',
                'message': (
                    'Financial health is EXCELLENT! '
                    'You are financially fit.'),
                'action': (
                    'Diversify investments across equity, '
                    'debt, and real estate.')
            })

        return recommendations

    # ==========================================
    # EMERGENCY FUND RECOMMENDATIONS
    # ==========================================

    def emergency_fund_recommendation(self,
                                       monthly_expenses,
                                       current_savings):
        """
        Specific recommendation for emergency fund.
        """
        recommended = monthly_expenses * 6
        coverage = (
            current_savings / monthly_expenses
            if monthly_expenses > 0 else 0)

        if coverage >= 6:
            return {
                'status': 'SAFE',
                'message': (
                    'Emergency fund is sufficient '
                    f'({coverage:.1f} months coverage).'),
                'action': (
                    'Redirect surplus to investments.')
            }
        elif coverage >= 3:
            shortfall = recommended - current_savings
            return {
                'status': 'MODERATE',
                'message': (
                    f'Emergency fund covers {coverage:.1f} '
                    'months. Target is 6 months.'),
                'action': (
                    f'Save ₹{shortfall:,.0f} more '
                    'to reach 6-month coverage.')
            }
        else:
            shortfall = recommended - current_savings
            return {
                'status': 'AT RISK',
                'message': (
                    'Emergency fund is insufficient. '
                    f'Only {coverage:.1f} months covered.'),
                'action': (
                    f'Priority: Save ₹{shortfall:,.0f} '
                    'to build a 6-month emergency fund.')
            }