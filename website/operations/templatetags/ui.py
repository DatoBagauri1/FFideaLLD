from django import template
from django.templatetags.static import static
from django.utils.html import format_html
from operations.translations import DEFAULT_LANGUAGE, translate, localize_detail, mechanic_name

register = template.Library()
register.filter("mechanic_name", mechanic_name)


@register.simple_tag(takes_context=True)
def t(context, key, *args):
    return translate(key, context.get("lang", DEFAULT_LANGUAGE), *args)


@register.filter
def tr(value, lang):
    return translate(value, lang)


@register.filter
def detail(value, lang):
    return localize_detail(str(value), lang)


@register.filter
def bay_label(bay, lang):
    if not bay:
        return translate("Awaiting check-in", lang)
    return translate(bay.get_zone_display() + " {0}", lang, bay.number)


@register.simple_tag
def icon(name, size=16):
    return format_html('<svg aria-hidden="true" class="icon" width="{}" height="{}"><use href="{}#{}"></use></svg>', size, size, static("vendor/icons.svg"), name)


@register.filter
def money(amount):
    return f"{amount:,.2f}".removesuffix(".00")
